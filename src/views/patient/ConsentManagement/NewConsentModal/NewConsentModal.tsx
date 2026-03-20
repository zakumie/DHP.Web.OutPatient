import { CCard, CCardBody, CCol, CRow } from "@coreui/react-pro";
import { TextField } from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { t } from "i18next";
import { FC, FormEvent, memo, useCallback, useEffect, useMemo, useState } from "react";
import { useMultiState } from "hooks/useMultiState";
import { useService } from "contexts/ServicesContext";
import PersonService from "services/PersonService";
import { formatFullName } from "helpers/GlobalHelper";
import OrganizationService from "services/OrganizationService";
import { useSelector } from "react-redux";
import ConsentService, { PatientConsentRequest } from "services/ConsentService";
import ReferenceService, { Reference } from "services/ReferenceService";
import { TreeItemElement } from "helpers/TreeHelper";
import ModalDialog from "../ModalDialog";
import configData from 'config.json';
import SelectControl, { SelectOption } from "components/form/SelectControl";
import MethodContainer, { ConsentMethodsMap } from "../MethodContainer/MethodContainer";
import { PersonDocument } from "services/PersonDocumentService";
import { useDialogContext } from "contexts/DialogContext";
import { useErrorAlert, useSuccessAlert } from "hooks/useAlert";
import moment from "moment";
import EncounterService, { Encounter } from "services/EncounterService";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { userSelector } from "selectors/rootSelectors";
import { DocumentManagerConfig, useDocumentManager } from "modules/PersonDocumentsManager/hooks/useDocumentManager";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export type NewConsentModalProps = {
    showModal: boolean;
    onClose: () => any;
    patientId: string;
    providerId: string;
    facilityId: string;
}

const NewConsentModal : FC<NewConsentModalProps> = (props: NewConsentModalProps) => {
    const showErrorAlert = useErrorAlert();
    const showSuccessAlert = useSuccessAlert();
    const { triggerSave } = useDialogContext();

    const personService = useService(PersonService);
    const organizationService = useService(OrganizationService);
    const consentService = useService(ConsentService);
    const referenceService = useService(ReferenceService);
    const encounterService = useService(EncounterService);

    const connectedUser = useSelector(userSelector);
    const now = new Date();
    const initialState = {
        patientName: '',
        dob: null as Date|null,
        providerName: '',
        facilityName: '',
        consentTypes: [] as TreeItemElement<Reference>[],
        consentType: null as number | null,
        consentDate: now,
        isLoading: false,
        ccmStatusOptions: [] as SelectOption[],
        encounters: [] as Encounter[],
        methodsRefId: null as number|null,
        documentIds: null as string[]|null,
        status: '',
        statusRefId: undefined as number|undefined,
        selectedEncounterId: undefined as string|undefined,
    }
    const { componentState, handleMultipleChange, handleIndividualChange, } = useMultiState(initialState);
    const [consentMethods, setConsentMethods] = useState<Reference[]>([])
    const [ccmStatusOptions, setCCMStatusOptions] = useState<Reference[]>([])

    const dmc: DocumentManagerConfig = {
        patientId: props.patientId,
        defaultMainCategory: configData.CONSENTS_ROOT,
        defaultSubCategory: componentState.consentType ?? 0,
        disableMainCategory: false,
        disableSubCategory: false,
        showAttachFromDocumentManager: true,
    }

    const onUpdateDocuments = (personDocuments: PersonDocument[]) => {
        const ids = personDocuments.map(x => x.id);
        handleIndividualChange(ids, 'documentIds');
    }

    const documentManager = useDocumentManager(
        dmc,
        onUpdateDocuments
    );

    const canSave = useMemo(() => {
        const baseRequirements = componentState.consentType && componentState.consentDate && componentState.methodsRefId && componentState.status
        let documentRelatedRequirements = documentManager.state.pendingDocuments.length > 0 && documentManager.derived.canSaveDocuments
        const hasLinkedEncounter = componentState.selectedEncounterId !== undefined && componentState.selectedEncounterId.length > 0
        if (componentState.methodsRefId === configData.CONSENT_METHODS.VERBAL) {
            documentRelatedRequirements = documentRelatedRequirements || hasLinkedEncounter
        }
        return baseRequirements && documentRelatedRequirements
    }, [componentState.consentType, componentState.consentDate, componentState.methodsRefId, componentState.status, documentManager, componentState.selectedEncounterId, componentState.methodsRefId])
        
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {

        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget;
        event.preventDefault();
        event.stopPropagation();

        if (!form.checkValidity() || !canSave) {
            console.error('Form is invalid');
            handleIndividualChange(false, "isLoading");
            return;
        }

        const saveResult = await triggerSave();
        if(saveResult === false) {
            handleIndividualChange(false, "isLoading");
            return;
        }

        const addDocumentKey = `add-consent-document-${props.patientId}`;
        const verbalKey = `verbal-consent-${props.patientId}`;

        let documentIds: string[] = [];
        if(saveResult[addDocumentKey]) {
            const documentsToAttach = saveResult[addDocumentKey] as PersonDocument[];
            documentIds = documentsToAttach.map(x => x.id);
        } else if(saveResult[verbalKey]) {
            const documentsToAttach = saveResult[verbalKey] as PersonDocument[];
            documentIds = documentsToAttach.map(x => x.id);
        }

        const consentRequest = {
            patientId: props.patientId,
            organizationId: props.facilityId,
            providerId: props.providerId,
            consentStatusRefId: componentState.statusRefId,
            consentCategoryRefId: componentState.consentType,
            methodRefId: componentState.methodsRefId,
            encounterId: componentState.selectedEncounterId,
            status: componentState.status,
            consentDate: componentState.consentDate,
            documentIds,
        } as PatientConsentRequest;        

        const result = await consentService.CreatePatientConsent(consentRequest);
        if (result.success) {
            showSuccessAlert(t('patient.detail.consents.consentcreationconfirmation'));
        } else {
            showErrorAlert(t('patient.detail.consents.consentcreationerror'));
        }

        handleIndividualChange(false, "isLoading");
        props.onClose();
    }

    useEffect(() => {
        (async () => {
            const [person, organization, consentStatuses] = await Promise.all([
                personService.getPatientDetail(props.patientId),
                organizationService.GetOrganizationById(props.facilityId),
                referenceService.GetReferencesByTypeName('CONSENT_STATUS')
            ])
            const encounters = await encounterService.GetEncounters({
                patientId: props.patientId,
            }) ?? [];

            const availableCcmStatuses = [
                configData.CONSENT_STATUSES.CONSENTED,
                configData.CONSENT_STATUSES.REFUSED,
            ];

            const consentTypeReferences = await referenceService.GetReferenceTree(configData.CONSENTS_ROOT) as TreeItemElement<Reference>[];
            const ccmStatusOptions = consentStatuses.filter(x => availableCcmStatuses.includes(x.id));

            setCCMStatusOptions(ccmStatusOptions)

            const consentMethodTypeReferences = (await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.CONSENT_METHOD))
                .filter(x => x.id === configData.CONSENT_METHODS.ADD_DOCUMENT || x.id === configData.CONSENT_METHODS.VERBAL) as Reference[]; // TODO: temp fix, remove
            setConsentMethods(consentMethodTypeReferences)
            if (person.data) {
                const patientModel = person.data;
                handleMultipleChange({
                    patientName: formatFullName(patientModel.firstname, patientModel.lastname),
                    dob: new Date(moment(patientModel.dob).format()),
                });
            } else {
                console.error('Error loading patient details', person);
            }
            
            handleMultipleChange({
                facilityName: organization.name,
                providerName: formatFullName(connectedUser.firstname, connectedUser.lastname),
                consentTypes: consentTypeReferences[0]?.children || [],
                encounters,
                ccmStatusOptions,
            });
        })();

    }, [props.patientId, connectedUser.firstname, connectedUser.lastname, encounterService, handleMultipleChange, organizationService, personService, props.facilityId, referenceService]);

    const methodOptions = useMemo(() => {
        return consentMethods.map((x: Reference) => ({
            label: x.value,
            value: x.id.toString(),
        } as SelectOption));
    }, [consentMethods]);

    const encounterOptions = useMemo(() => {
        return componentState.encounters.map(x => ({
            label: `${x.providerName} - ${x.encounterType} - ${moment(x.dos).format('L')}`,
            value: x.encounterId,
        } as SelectOption))
    }, [componentState.encounters]);

    const handleClose = useCallback(() => {
        if(!canSave) {
            props.onClose();
        }
    }, []);

    const isCcm = useMemo(() => componentState.consentType === configData.CONSENT_CATEGORY.CCM, [componentState.consentType]);
    const doesVerbalConsentDetailsNeedFilling = useMemo(() => componentState.consentType === configData.CONSENT_METHODS.VERBAL && (componentState.documentIds === null && componentState.selectedEncounterId === undefined), [componentState.consentType])

    return (
        <>
        {props.showModal &&
        <ModalDialog
            show={props.showModal}
            title={t('patient.detail.consents.modaltitle')}
            size="xl"
            alignment="center"
            backdrop="static"
            modalClassName="new-consent-modal"
            bodyClassName="form-body"
            onClose={handleClose}
            onSubmit={handleSubmit}
        >
            <ModalDialog.Content>
                <CCard className="mh30rem">
                <CCardBody className="app-card-body">        
                <CRow>
                    <CCol md={6}>
                        <div style={{
                            fontWeight: "bold", 
                            fontSize: '14px', 
                            color: "#000000", 
                            whiteSpace: 'nowrap' 
                        }}>
                            {t('patient.detail.consents.informationlabel')}
                        </div>
                    </CCol>
                </CRow>
                <CRow>
                    <CCol md={6}>
                        <div style={{ marginTop: '16px' }}>
                            <span>{t('patient.detail.consents.patientname')}</span>
                            <input 
                                className="macro-text-area p-2" 
                                id='patientName' 
                                disabled 
                                value={componentState.patientName}
                                title={t('patient.detail.consents.patientname')}
                                placeholder={t('patient.detail.consents.patientname')}
                                />
                        </div>
                    </CCol>
                    <CCol md={3}>
                        <div style={{ marginTop: '16px' }}>
                            <span>{t('patient.detail.consents.dob')}</span>
                            <input 
                                className="macro-text-area p-2" 
                                id='dob' 
                                disabled 
                                value={componentState.dob ? moment(componentState.dob).format("MM/DD/YYYY") : ""}
                                title={t('patient.detail.consents.dob')}
                                placeholder={t('patient.detail.consents.dob')}
                                />
                        </div>
                    </CCol>
                </CRow>
                <CRow>
                    <CCol md={6}>
                        <div style={{ marginTop: '16px', }}>
                            <span>{t('patient.detail.consents.facilityname')}</span>
                            <input 
                                className="macro-text-area p-2" 
                                id="inputFacility" 
                                disabled 
                                value={componentState.facilityName}
                                title={t('patient.detail.consents.facilityname')}
                                placeholder={t('patient.detail.consents.facilityname')}
                            />
                        </div>                               
                    </CCol>
                    <CCol md={6}>
                        <div style={{ marginTop: '16px', }}>
                            <span>{t('patient.detail.consents.providername')}</span>
                            <input 
                                className="macro-text-area p-2" 
                                id="inputProvider" 
                                disabled 
                                value={componentState.providerName}
                                title={t('patient.detail.consents.providername')}
                                placeholder={t('patient.detail.consents.providername')}
                                />
                        </div>
                    </CCol>
                </CRow>

                <CRow>
                    <CCol md={4}>
                        <div style={{ marginTop: '16px', }}>
                        <SelectControl 
                            inputId="inputEncounters"  
                            inputRequired={doesVerbalConsentDetailsNeedFilling} 
                            inputClassName="patient-detail-form-input"
                            inputLabel={t('patient.detail.consents.encounter')} 
                            options={encounterOptions} 
                            disabled={false} 
                            value={componentState.selectedEncounterId}
                            onChangeEvent={event => {
                                handleIndividualChange(event.target.value, 'selectedEncounterId');
                            }}
                        />
                        </div>
                    </CCol>
                    <CCol md={4}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <div style={{ marginTop: '16px', }}>
                            <DatePicker
                                renderInput={(props) => <TextField required {...props} />}
                                label={t('patient.detail.consents.consentdate')}
                                value={componentState.consentDate}
                                onChange={(newValue) => {
                                    handleIndividualChange(newValue, 'consentDate')
                                }}
                                maxDate={new Date()}
                            />
                        </div>
                        </LocalizationProvider>
                    </CCol>
                </CRow>

                <CRow>
                    <CCol md={6}>
                        <div style={{ marginTop: '16px', }}>
                            <SelectControl 
                                inputId="inputConsentMethod"  
                                inputRequired={false} 
                                inputClassName="patient-detail-form-input"
                                inputLabel={t('patient.detail.consents.historyconsentmethod')} 
                                options={methodOptions} 
                                disabled={false} 
                                onChangeEvent={event => {
                                    handleIndividualChange(Number(event.target.value), 'methodsRefId');
                                }}
                            />
                        </div>
                    </CCol>
                </CRow>
                {componentState.methodsRefId != null && componentState.methodsRefId in ConsentMethodsMap &&
                    <MethodContainer 
                        key={`${ConsentMethodsMap[componentState.methodsRefId]}-${props.patientId}`}
                        consentType={componentState.consentType ?? 0}
                        method={ConsentMethodsMap[componentState.methodsRefId]} 
                        patientId={props.patientId} 
                        status={""} 
                        onStatusUpdate={function (s: string): void {
                            throw new Error("Function not implemented.");
                        }}
                        onUpdateDocuments={(d: PersonDocument[]) => {
                            const ids = d.map(x => x.id);
                            handleIndividualChange(ids, 'documentIds');
                        }}
                        onConsentTypeChange={(id: number) => {
                            handleMultipleChange({
                                consentType: id,
                                status: "",
                            })
                        }}        
                        documentManager={documentManager}
                        selectedEncounterId={componentState.selectedEncounterId}
                    />
                }

                {isCcm &&
                <CRow>
                    <CCol md={6}>
                        <div style={{ marginTop: '16px', }}>
                            <span>{t('patient.detail.consents.ccmconsentstatus')}</span>
                            <SelectDropdown 
                                id="inputCcmConsentType" 
                                disabled={false} 
                                required={false} 
                                value={componentState.statusRefId}
                                onChange={e => {
                                    handleMultipleChange({
                                        status: e.target.selectedOptions[0]?.text,
                                        statusRefId: Number(e.target.value),
                                    });
                                }}
                            >
                                <option key="" value="">Select...</option>
                                {
                                    ccmStatusOptions.map((option, i) => (
                                        <option key={option.id} value={option.id}>{option.value}</option>
                                    ))
                                }
                            </SelectDropdown>
                        </div>
                    </CCol>
                </CRow>
                }

                {!isCcm &&
                <CRow>
                    <CCol md={12}>
                        <span>{t('patient.detail.consents.historyconsentstatus')} *</span>
                        <textarea 
                            value={componentState.status} 
                            disabled={false} 
                            id="status" 
                            className="macro-text-area" 
                            maxLength={256} 
                            onChange={e => handleIndividualChange(e.target.value, "status")}
                            title={t('patient.detail.consents.historyconsentstatus')}
                            placeholder={t('patient.detail.consents.historyconsentstatus')}
                            />
                    </CCol>
                </CRow>
                }
                </CCardBody>
                </CCard>
            </ModalDialog.Content>
            <ModalDialog.FooterContent>
                <TertiaryButton className="me-2" onClick={handleClose} type="button">
                    {t('global.buttons.text.close')}
                </TertiaryButton>
                <PrimaryLoadingButton
                    className="ms-2"
                    type="submit"
                    disabled={!canSave || componentState.isLoading}
                    loading={componentState.isLoading}
                >
                    {t('global.buttons.text.update')}
                </PrimaryLoadingButton>
            </ModalDialog.FooterContent>
        </ModalDialog>
        }
        </>        
    );
}

export default memo(NewConsentModal);

