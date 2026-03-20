import { CModal, CModalTitle, CSpinner } from "@coreui/react-pro";
import { useService } from "contexts/ServicesContext";
import { useMultiState } from "hooks/useMultiState";
import { useEffect, useMemo } from "react";
import InsuranceVerificationService, { CoverageDetectionHistory, findMatchingCarrier, InsuranceHistoryResponse, sanitizeHtml } from "services/InsuranceVerificationService";
import ShadowHtmlView, { InsuranceInfo } from "./ShadowHtmlView";
import { InsuranceModal } from "views/patient/modal/InsuranceModal";
import { SelectOption } from "components/form/SelectControl";
import PersonService, { AddressModel, InsuranceCommunicationModel, PersonInsurance } from "services/PersonService";
import { getReferencesSelectOptionByType } from "helpers/GlobalHelper";
import ReferenceService, { ReferenceCarrier } from "services/ReferenceService";
import configData from '../../config.json'
import { InsuranceCommunicationType } from "constants/enums";
import { dataSourceValue } from "constants/globalConstants";
import { t } from "i18next";
import Spinner from "components/loader/Spinner";
import { getPolicyHolders } from "views/patient/Insurance";
import { ModalHeader } from "components/modals/ModalHeader";
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";
import styles from "./CoverageHistoryDetailModal.module.scss";

interface CoverageHistoryDetailModalProps {
    selectedItem: CoverageDetectionHistory,
    insurances?: any[],
    setInsurances?: (insurances: any[]) => void;
    patientId: string,
    lastName: string,
    firstName: string,
    onClose: () => void,
}

export default function CoverageHistoryDetailModal({ selectedItem, patientId, lastName, firstName, insurances, onClose, setInsurances }: CoverageHistoryDetailModalProps) {
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        detailVisible: false,
        createInsuranceVisible: false,
        history: undefined as InsuranceHistoryResponse | undefined,
        loading: false,
        dataLoaded: false,
        insuranceLoading: false,
        insurances: insurances ?? [] as any[],
        personContacts: [] as any[],
        relationshipToInsured: [] as SelectOption[],
        carriers: [] as ReferenceCarrier[],
        detail: undefined as PersonInsurance | undefined,
        info: undefined as InsuranceInfo | undefined,
    })

    const alert = useAlert();

    const insuranceService = useService(InsuranceVerificationService);
    const personService = useService(PersonService);
    const referencesService = useService(ReferenceService);

    const fetchDetail = async (id: string) => {
        handleMultipleChange({
            loading: true,
            detailVisible: true
        })

        const [insuranceModel, carriers, history] = await Promise.all([
            insurances ? insurances : personService.getInsuranceByPerson(patientId),
            referencesService.GetRefCarriers(),
            insuranceService.GetCoverageHistoryDetail(id)
        ])

        if (!history) {
            alert(Severity.Error, t('coverageEligibility.notifications.coverageDetailFetchError'));
            handleIndividualChange(false, 'detailVisible')
            return;
        }

        history.htmlContent = sanitizeHtml(history)

        handleMultipleChange({
            insurances: insuranceModel,
            carriers: carriers,
            history: history,
            loading: false
        })
    };

    const createdInsurances = useMemo(() => {
        return componentState.insurances?.map(x => ({
            carrierName: x.insuranceName,
            payerId: x.payerName,
            policyNumber: x.policyNumber
        } as InsuranceInfo))
    }, [componentState.insurances])

    const formatDtpDate = (date: unknown): string | null => {
        if (date === null || date === undefined) return null;
        const raw = String(date).trim();
        if (!raw) return null;

        // Common 271 DTP format: YYYYMMDD
        if (/^\d{8}$/.test(raw)) {
            const yyyy = raw.slice(0, 4);
            const mm = raw.slice(4, 6);
            const dd = raw.slice(6, 8);
            return `${yyyy}-${mm}-${dd}`;
        }

        return raw;
    }

    const handleCreateInsurance = async (info: InsuranceInfo) => {
        let carrierRefs = componentState.carriers;
        handleMultipleChange({
            insuranceLoading: true,
        })

        if (!componentState.dataLoaded) {
            const [contacts, references, carriers] = await Promise.all([
                personService.getContactByPerson(patientId),
                referencesService.GetReferences(),
                referencesService.GetRefCarriers()
            ])
            const relationshipToInsured = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT)
            const contactModels = contacts.data.filter((contact: any) => contact.isDeleted !== true);
            carrierRefs = carriers;
            handleMultipleChange({
                dataLoaded: true,
                personContacts: contactModels,
                relationshipToInsured,
                carriers: carriers,
            })
        }

        let historyJson: any = {};
        try {
            historyJson = JSON.parse(componentState.history?.jsonContent || "{}");
        } catch (err) {
            console.error("JSON parse error:", err);
        }

        //Find correct UnsolicitedResponse by payerId + carrierName
        let matchingUnsolicitedResponse: any = null;

        if (Array.isArray(historyJson.UnsolicitedResponses)) {
            matchingUnsolicitedResponse = historyJson.UnsolicitedResponses.find((res: any) => {
                const p = res?.ParsedOutput;
                if (!p) return false;

                const parsedCarrierId = String(p.CarrierCode || "").trim();
                const parsedCarrierName = String(p.CarrierName || "").trim().toUpperCase();
                const parsedMemberId = String(p.MemberId || "").trim();

                const targetName = info.carrierName.toUpperCase();
                const targetPayerId = String(info.payerId);
                const targetMemberId = String(info.policyNumber);

                return (
                    parsedCarrierId === targetPayerId &&
                    parsedCarrierName === targetName &&
                    parsedMemberId === targetMemberId
                );
            });
        }

        //Extract subscriber info
        let subFirst = undefined as string | undefined;
        let subLast = undefined as string | undefined;
        let subMiddle = undefined;
        let subDob = undefined;
        let groupNumber = undefined;
        let endDate = null as string | null;

        if (matchingUnsolicitedResponse?.ParsedOutput) {
            const p = matchingUnsolicitedResponse.ParsedOutput;

            // Subscriber
            if (p.Subscriber) {
                subFirst = p.Subscriber.First;
                subLast = p.Subscriber.Last;
                subMiddle = p.Subscriber.Middle;
                subDob = p.Subscriber.Dob;
            }

            // Group Number
            groupNumber = p.GroupNumber;

            // Coverage end date (271 DTP*347)
            if (Array.isArray(p.Dtps)) {
                const dtp347 = p.Dtps.find((d: any) => String(d?.Type || '').trim() === '347');
                endDate = formatDtpDate(dtp347?.Date);
            }
        }

        let carrier = findMatchingCarrier(carrierRefs, info)

        let addresses: AddressModel[] = []
        let phones: InsuranceCommunicationModel[] = []
        if (carrier) {
            const phone = {} as InsuranceCommunicationModel;
            const address = {} as AddressModel;
            const stateReferences = await referencesService.GetReferencesByTypeName(configData.REFERENCE_TYPES.STATES);
            address.city = carrier.city;
            address.street1 = carrier.address1;
            address.zip = carrier.zip;
            address.state = stateReferences.find(x => x.value === carrier?.state)?.id.toString() ?? "";
            address.addrTypeRefId = configData.INSURANCE_ADDRESS_TYPE.CLAIMS_PROCESSING;
            phone.commValue = carrier.phoneNumber;
            phone.commTypeRefId = InsuranceCommunicationType.CUSTOMER_SERVICE;
            addresses.push(address)
            phones.push(phone)
        }

        handleMultipleChange({
            detail: {
                groupNumber: groupNumber,
                policyHolderFirstName: subFirst,
                policyHolderLastName: subLast,
                policyHolderMiddleName: subMiddle,
                policyHolderDOB: subDob,
                insuranceName: carrier?.insuranceName,
                addressModels: addresses,
                communicationModels: phones,
                personId: patientId,
                effectiveDate: selectedItem.createdDate,
                endDate: endDate,
                policyNumber: info.policyNumber,
                dataSource: dataSourceValue,
                payerName: info.payerId,
            } as PersonInsurance,
            info: info,
            insuranceLoading: false,
            createInsuranceVisible: true
        })
    }

    const fetchInsurances = async () => {
        const insurances = await personService.getInsuranceByPerson(patientId);
        handleIndividualChange(insurances, 'insurances');
        if (setInsurances) {
            setInsurances(insurances)
        }
    }

    useEffect(() => {
        fetchDetail(selectedItem.id);
    }, [selectedItem.id])

    const policyHolders = useMemo(() => {
        return getPolicyHolders(componentState.personContacts, componentState.relationshipToInsured, patientId, firstName, lastName)
    }, [componentState.personContacts, componentState.relationshipToInsured, patientId, firstName, lastName])

    return (
        <>
            <CModal
                size={componentState.createInsuranceVisible ? undefined : 'xl'}
                alignment="center"
                backdrop="static"
                visible={componentState.detailVisible}
                onClose={onClose}
                className={componentState.createInsuranceVisible ? styles.customCoverageModal : ''}
            >
                <ModalHeader titleCode={t('coverageEligibility.titles.coverageDetection')} />
                {componentState.insuranceLoading && <Spinner zIndex={10} />}
                {componentState.loading ? (
                    <div className="p-3 d-flex justify-content-center">
                        <CSpinner color="primary" variant="grow" />
                    </div>
                ) : (
                    <div style={{ height: '80vh' }} className={componentState.createInsuranceVisible ? "d-flex" : ''}>

                        <div style={{ overflow: 'auto', height: '100%', flexGrow: 1 }}>
                            <ShadowHtmlView
                                html={componentState.history?.htmlContent || ''}
                                isActive={selectedItem.coverageStatus.toUpperCase() === 'ACTIVE'}
                                onNetworkLineClick={handleCreateInsurance}
                                createdInsurances={createdInsurances}
                                carriers={componentState.carriers}
                            />
                        </div>

                        {
                            componentState.createInsuranceVisible &&
                            <div className="m-2 rounded-3 d-flex flex-column" style={{ flexGrow: 1, border: '1px solid #6faae5', borderTop: 'none' }}>
                                {
                                    <div className="flex-grow-1 rounded-2 ps-3" style={{ backgroundColor: '#051923', color: 'white' }}>
                                        <CModalTitle className="fw-bold" style={{ fontSize: "20px" }}>
                                            {t('patient.insurance.newinsurance')}
                                        </CModalTitle>
                                    </div>
                                }
                                <div style={{ overflow: 'auto', flexGrow: 1 }}>
                                    <InsuranceModal
                                        initialState={componentState.detail}
                                        insuranceModels={componentState.insurances}
                                        isEdit={false}
                                        personContacts={componentState.personContacts}
                                        personId={patientId}
                                        policyHolders={policyHolders}
                                        refreshInsurance={fetchInsurances}
                                        visible={componentState.createInsuranceVisible}
                                        carriers={componentState.carriers}
                                        setVisible={() => handleIndividualChange(false, 'createInsuranceVisible')}
                                        modalMode={false}
                                    />
                                </div>
                            </div>
                        }

                    </div>
                )}
            </CModal>
        </>
    );
}
