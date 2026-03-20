import { useState,useEffect, useCallback, useMemo } from 'react'
import { CRow, CCol, CCard, CCardBody, CFormLabel, CButton } from '@coreui/react-pro'
import moment from 'moment'
import { t } from "i18next";

import { SelectOption } from "../../components/form/SelectControl";
import configData from '../../config.json'
import PersonService, { PersonInsurance, PersonModel } from '../../services/PersonService'
import { Reference } from "../../services/ReferenceService";
import { getReferencesSelectOptionByType }  from '../../helpers/GlobalHelper'
import { getAddressStateText, getAddressTypeText, getCity, getInsuranceEmail, getInsuranceEmailTypeText, getInsurancePhoneNumber, getInsurancePhoneTypeText, getStreet1, getStreet2, getZip } from '../../helpers/PatientHelper';
import { dataSourceValue, DATASOURCE_MATRIX_CARE, DATASOURCE_PCC } from '../../constants/globalConstants';
import { useCheckUserPermission, useCheckUserPermissions } from 'hooks/useCheckUserPermission';
import { InsuranceModal } from './modal/InsuranceModal';
import { useService } from 'contexts/ServicesContext';
import { DeleteConfirmationModal } from 'components/modals/DeleteConfirmationModal';
import { useCurrentUser } from 'modules/current-user';
import InsuranceStatusButton from 'components/insuranceEligibilities/InsuranceStatusButton';
import CoverageStatusButton from 'components/insuranceEligibilities/CoverageStatusButton';
import InsuranceVerificationService, { CoverageDetectionHistory } from 'services/InsuranceVerificationService';

export const getPolicyHolders = (personContacts: any[], relationshipToInsured: SelectOption[], patientId: string, firstName: string, lastName: string) => {
    const options: SelectOption[] = [];
    const nonSelfPersonContacts = personContacts.filter(c => c.relToPatientRefId !== configData.RELATIONSHIP_TO_PATIENT_SELF_REF_ID)
    relationshipToInsured.forEach(type => {
        const refId = Number(type.value!);
        if (refId === configData.RELATIONSHIP_TO_PATIENT_SELF_REF_ID) {
            options.push({
                value: `${refId}&${patientId}`,
                label: `${type.label} - ${firstName} ${lastName}`
            })
        } else {
            nonSelfPersonContacts.forEach(el => {
                if (el.relToPatientRefId === refId) {
                    options.push({
                        value: `${refId}&${el.contactPersonModel.id}`,
                        label: `${type.label} - ${el.contactPersonModel.firstname} ${el.contactPersonModel.lastname}`
                    })
                }
            })
        }
    })
    return options;
}

interface InsuranceTabProps {
    patient: PersonModel,
    orgId?: string,
    references: Reference[],
    personContacts: any[],
    getPatientDetail: (id: string) => Promise<PersonModel>
}

function Insurance({
    patient,
    orgId,
    references,
    personContacts,
    getPatientDetail
}: InsuranceTabProps) {

    const user = useCurrentUser();
    const [relationshipToInsured, setRelationshipToInsured] = useState<SelectOption[]>([])
    const [isEdit, setIsEdit] = useState(false)
    const [showInsuranceModal, setShowInsuranceModal] = useState(false)
    const [insuranceModels, setInsuranceModels] = useState<PersonInsurance[]>([]);
    const [coverageHistories, setCoverageHistories] = useState<CoverageDetectionHistory[]>([]);
    const [showDeleteInsuranceModal, setShowDeleteInsuranceModal] = useState(false)
    const [selectedInsuranceIdToDelete, setSelectedInsuranceIdToDelete] = useState("")
    const [detail, setDetail] = useState<any>({
        addressModels:[{}],
        communicationModels:[{},{}]
    });

    const canViewEligibility = useCheckUserPermission('ELIGIBILITY_VIEW');
    const canCheckEligibility = useCheckUserPermission('ELIGIBILITY_CHECK');
    const canViewCoverage = useCheckUserPermission('COVERAGE_VIEW');
    const canCheckCoverage = useCheckUserPermission('COVERAGE_CHECK');
    
    const personService = useService(PersonService)
    const insuranceVerificationService = useService(InsuranceVerificationService)
    const [canViewInsurance, canEditInsurance, canCreateInsurance, canDeleteInsurance] = useCheckUserPermissions(["VIEW_INSURANCE", "EDIT_INSURANCE", "CREATE_INSURANCE", "DELETE_INSURANCE"])
    const allowEditInsurance = useCallback((item: PersonInsurance) => canEditInsurance && item.dataSource === dataSourceValue && item.insuranceOrgId !== null && item.insuranceOrgId === user.orgid, [canEditInsurance, user.orgid])
    const allowDeleteInsurance = useCallback((item: PersonInsurance) => canDeleteInsurance && item.dataSource === dataSourceValue && item.insuranceOrgId !== null && item.insuranceOrgId === user.orgid, [canDeleteInsurance, user.orgid])
    
    const refreshInsurance = useCallback(async (personId: string) => {
        try {
            const insuranceList = await personService.getInsuranceByPerson(personId);
            setInsuranceModels(insuranceList);
            setShowInsuranceModal(false)
        } catch (e) {
            console.error(e);
        }
    }, [personService])

    const fetchCoverageHistories = async () => {
        const res = await insuranceVerificationService.GetCoverageHistories(patient.id);
        setCoverageHistories(res)
    }

    useEffect(() => {
        if (patient.id && canViewCoverage) {
            fetchCoverageHistories();
        }
    }, [patient.id])

    useEffect(() => {
        setRelationshipToInsured(getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT))
        refreshInsurance(patient.id);
    }, [patient.id, references, refreshInsurance]);

    const policyHolders = useMemo(() => {
        return getPolicyHolders(personContacts, relationshipToInsured, patient.id, patient.firstname, patient.lastname)
    }, [personContacts, relationshipToInsured, patient.id, patient.firstname, patient.lastname])

    const insuranceDetail = (item: Partial<PersonInsurance>, isEdit: boolean) =>{
        setDetail(item);
        setShowInsuranceModal(true);
        setIsEdit(isEdit);
    }

    const handleDelete = async () => await personService.deleteInsurance(selectedInsuranceIdToDelete)

    const onDeleteSuccess = async () => {
        setSelectedInsuranceIdToDelete("")
        await refreshInsurance(patient.id)
        await getPatientDetail(patient.id)
    }

    const deleteInsurance = (insuranceId: string) => {
        setShowDeleteInsuranceModal(true)     
        setSelectedInsuranceIdToDelete(insuranceId)   
    }

    const getPolicyHolderName = (item: PersonInsurance) => {
        const id = item.id !== undefined && (item.relToInsuredPersonId !== undefined && item.relToInsuredPersonId !== null) && item.relToInsuredRefId !== undefined ? `${item.relToInsuredRefId}&${item.relToInsuredPersonId}` : `${configData.RELATIONSHIP_TO_PATIENT_SELF_REF_ID}&${patient.id}`;
        const policyHolder = policyHolders.find(c => c.value === id);
        return policyHolder?.label ?? "";
    }

    const copyInsuranceDetail = (item: PersonInsurance) =>{
        const copyItem = {
            ...item,
            id: undefined,
            insuranceTypeRefId: undefined,
            insuranceName: '',
            effectiveDate: item.effectiveDate,
            dataSource: dataSourceValue,
        };
        insuranceDetail(copyItem, false)
    }

    return (
        <CCard className="mh30rem">
            {
                <CRow className="header-add-new">
                    <CCol>
                        <div className='d-flex position-absolute' style={{ top: '-60px', right: '12px' }}>
                            <CoverageStatusButton
                                orgId={orgId}
                                canCheck={canCheckCoverage}
                                canView={canViewCoverage}
                                patientId={patient.id}
                                lastName={patient.lastname}
                                firstName={patient.firstname}
                                histories={coverageHistories}
                                insurances={insuranceModels}
                                setInsurances={(items) => setInsuranceModels(items)}
                            />
                        </div>
                        {canCreateInsurance &&
                        <CButton 
                            className="ml-1 ms-1 header-add-new btn-main" 
                            size="sm" 
                            color="primary"
                            onClick={() => {
                                insuranceDetail({
                                    dataSource: dataSourceValue,
                                    addressModels: [],
                                    communicationModels: [],
                                    relToInsuredPersonId: patient.id,
                                    relToInsuredRefId: configData.RELATIONSHIP_TO_PATIENT_SELF_REF_ID
                                }, false)
                            }}
                        >
                            {t('global.buttons.text.add')}
                        </CButton> }
                    </CCol>
                </CRow>
            }
            <CCardBody className='app-card-body'>
                <CRow>
                    <CCol md={12}>
                        {(canViewInsurance || canEditInsurance) && insuranceModels.map((item, index) => (
                            <CCard
                                key={item.id}
                                className={`mb-4 grid-item patient-detail-form-input ${(item.dataSource === DATASOURCE_PCC || item.dataSource === DATASOURCE_MATRIX_CARE) ? "border-blue" : ""}`}
                            >                   
                                <CCardBody>                                                
                                    <CRow>
                                        <CCol md={2} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.source')}</CFormLabel>
                                            <span className="form-text">{item.dataSource === "Altea" ? "Aarista" : item.dataSource}{item.dataSource === dataSourceValue && item.insuranceOrgName ? ` - ${item.insuranceOrgName}` : ""}</span>
                                        </CCol>
                                        <CCol md={1} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.type')}</CFormLabel>
                                            <span className="form-text">{item.insuranceType}</span>
                                        </CCol>
                                        <CCol md={1} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.payerType')}</CFormLabel>
                                            <span className="form-text">{item.payerType}</span>
                                        </CCol>
                                        <CCol md={2} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.insurance')}</CFormLabel>
                                            <span className="form-text">{item.insuranceName}</span>
                                        </CCol>
                                        <CCol md={1} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.policyNumber')}</CFormLabel>
                                            <span className="form-text">{item.policyNumber}</span>
                                        </CCol>
                                        <CCol md={1} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.effectiveDate')}</CFormLabel>
                                            <span className="form-text">{moment(item.effectiveDate).format("MM/DD/yyyy")}</span>
                                        </CCol>
                                        <CCol md={1} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.endDate')}</CFormLabel>
                                            <span className="form-text">{item.endDate ? moment(item.endDate).format("MM/DD/yyyy") : ""}</span>
                                        </CCol>
                                        <CCol className="table-item-action" md={3}>
                                            <InsuranceStatusButton
                                                orgId={orgId}
                                                canCheck={canCheckEligibility}
                                                canView={canViewEligibility}
                                                histories={item.insuranceEligibilityHistories}
                                                insuranceId={item.id} />
                                            {allowEditInsurance(item) && <CButton color="primary" variant="outline" shape="square" className='app-edit-btn' size="sm" onClick={() => insuranceDetail(item, true)}>{t('global.buttons.text.edit')}</CButton>}
                                            {allowDeleteInsurance(item) && <CButton size="sm" color="danger" className="ml-1 app-delete-btn"  onClick={() => deleteInsurance(item.id)}>{t('global.buttons.text.delete')}</CButton>}                     
                                            {canCreateInsurance && <CButton className="ml-1 header-add-new btn-main" size="sm" color="primary" onClick={() => copyInsuranceDetail(item)}>{t('global.buttons.text.copynew')}</CButton>}
                                        </CCol>
                                    </CRow>
                                    <CRow className="grid-header-line">
                                        <CCol md="12">
                                            <ul className="nav nav-underline" role="navigation"></ul>
                                        </CCol>
                                    </CRow>
                                    <CRow className="grid-address-phone">
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.communication.phoneType')}</CFormLabel>
                                            <span className="form-text">{getInsurancePhoneTypeText(item.communicationModels, references)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.communication.phoneNumber')}</CFormLabel>
                                            <span className="form-text">{getInsurancePhoneNumber(item.communicationModels)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.communication.emailType')}</CFormLabel>
                                            <span className="form-text">{getInsuranceEmailTypeText(item.communicationModels, references)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.communication.emailAddress')}</CFormLabel>
                                            <span className="form-text">{getInsuranceEmail(item.communicationModels)}</span>
                                        </CCol>
                                        <CCol md={1} className="d-flex flex-column">
                                            <CFormLabel>{t('patient.insurance.group')} #</CFormLabel>
                                            <span className="form-text">{item.groupNumber}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.insurance.policyHolder')}</CFormLabel><br/>
                                            <span className="form-text">{getPolicyHolderName(item)}</span>
                                        </CCol>
                                        <CCol md={2}></CCol>
                                    </CRow>
                                    <CRow className="grid-header-line">
                                        <CCol md="12">
                                            <ul className="nav nav-underline" role="navigation"></ul>
                                        </CCol>
                                    </CRow>
                                    <CRow className="grid-address-phone">
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.address.addressType')}</CFormLabel>
                                            <span className="form-text">{getAddressTypeText(item.addressModels, references)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.address.addressLine1')}</CFormLabel>
                                            <span className="form-text">{getStreet1(item.addressModels)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.address.addressLine2')}</CFormLabel>
                                            <span className="form-text">{getStreet2(item.addressModels)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.address.city')}</CFormLabel>
                                            <span className="form-text">{getCity(item.addressModels)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.address.state')}</CFormLabel>
                                            <span className="form-text">{getAddressStateText(item.addressModels, references)}</span>
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>{t('patient.address.zip')}</CFormLabel>
                                            <span className="form-text">{getZip(item.addressModels)}</span>
                                        </CCol>
                                    </CRow>
                                </CCardBody>
                            </CCard>
                        ))}
                    </CCol>
                </CRow>
            </CCardBody>
            <InsuranceModal
                visible={showInsuranceModal}
                setVisible={setShowInsuranceModal}
                isEdit={isEdit}
                personId={patient.id}
                refreshInsurance={refreshInsurance}
                initialState={detail}
                personContacts={personContacts}
                insuranceModels={insuranceModels}
                policyHolders={policyHolders}
            />
            <DeleteConfirmationModal
                title={t('patient.insurance.confirmation.deleteTitle')}
                bodyText={t('patient.insurance.confirmation.deleteConfirmation')}
                visible={showDeleteInsuranceModal}
                setVisible={setShowDeleteInsuranceModal}
                successMessage='Insurance succesfully deleted.'
                callback={onDeleteSuccess}
                deleteFn={handleDelete}
            />
        </CCard>
    )
}

export default Insurance