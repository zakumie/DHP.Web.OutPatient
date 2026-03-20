import { useEffect, FormEvent } from 'react'
import { CRow, CCol, CForm, CFormCheck, CButton, CFormFeedback, CModal, CModalBody, CCard, CCardBody } from '@coreui/react-pro'
import FormControl from "../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../components/form/SelectControl";
import configData from '../../config.json'
import PersonService from '../../services/PersonService'
import { Reference } from "../../services/ReferenceService";
import { getReferencesSelectOptionByType, getReferrenceTypeValue, HasUserPermission } from '../../helpers/GlobalHelper'
import { t } from "i18next";
import { ModalFooter } from '../../components/modals/ModalFooter';
import { ModalHeader } from '../../components/modals/ModalHeader';
import { useMultiState } from '../../hooks/useMultiState';
import { Communication } from '../../services/Models';
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { Severity } from '../../components/notifications/GeneralSnackBar';
import { dataSourceValue } from '../../constants/globalConstants';

interface PatientCommunicationProps {
    patient:any,
    personId: string,
    references: Reference[]
}

function PatientCommunication ({patient, personId, references }: PatientCommunicationProps) {

    const initialCommunicationState = {
        dataSource:"",
        commTypeList: [] as SelectOption[],
        commTypeEmails: [] as SelectOption[],
        commTypePhones: [] as SelectOption[],
        showCommunicationDetail: false,
        communicationValidated: false,
        commTypeRefId: "",
        commValue: "",
        isPreferredComm: false,
        typeValid: true,
        communicationModels: [] as Communication[],
        detail: {} as Partial<Communication>
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialCommunicationState)
    const personService = new PersonService()
    const globalContext = useGlobalContext()
    const view = HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalContext?.Permissions);
    const edit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalContext?.Permissions);
    const allowDelete = HasUserPermission(configData.PERMISSIONS.DELETE_PATIENT, globalContext?.Permissions);
    const allowAdd = ()=>{
        return patient.datasource == dataSourceValue;
    }
    useEffect(() => {
        const phones = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.COMMTYPEPHONE);
        const emails = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.COMMTYPEEMAIL);
        handleMultipleChange({
            commTypeEmails: emails,
            commTypePhones: phones,
            commTypeList: [...phones, ...emails]
        })
        personService.getCommunicationByPerson(personId).then((response) => {
            handleIndividualChange(response.data, "communicationModels")
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    const refreshCommunication = (personId: string) => {
        personService.getCommunicationByPerson(personId).then((response) => {
            handleMultipleChange({
                communicationModels: response.data,
                showCommunicationDetail: false
            })
        })
    }
    
    const communicationDetail = (item: Partial<Communication>) => {
        handleMultipleChange({
            dataSource:item.dataSource,
            detail: item,
            communicationValidated: false,
            showCommunicationDetail: true,
            commTypeRefId: item.commTypeRefId ? item.commTypeRefId.toString() : "",
            commValue: item.commValue,
            isPreferredComm: item.isPreferredComm
        })
    }

    const deleteCommunication = (item: Communication) => {
        // eslint-disable-next-line no-restricted-globals
        if (confirm(t('patient.communication.confirmDelete'))) {
            personService.deleteCommunication(item.id).then((_) => {
                globalContext?.setSeverityType(Severity.Success)
                globalContext?.setNotificationMessage(t('patient.communication.deletesuccess'))
                refreshCommunication(personId)
            })
        }
    }

    const closeCommunicationDetail = () => handleIndividualChange(false, "showCommunicationDetail");

    const validateType = () => {       
        const valid = componentState.communicationModels.filter(c => c.commTypeRefId === Number(componentState.commTypeRefId) && c.id !== componentState.detail.id).length === 0 || componentState.commTypeRefId === "" || componentState.commTypeRefId == null;
        handleIndividualChange(valid, "typeValid");
        return valid;
    }

    const handleCommunicationSubmit = (event: FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity() && validateType()) {    
            componentState.detail.dataSource =  componentState.dataSource;
            componentState.detail.commTypeRefId = Number(componentState.commTypeRefId);
            componentState.detail.commValue = componentState.commValue;
            componentState.detail.isPreferredComm = componentState.isPreferredComm;
            if (componentState.detail.id === undefined) {
                componentState.detail.personId = personId
            }
            componentState.detail.entityName = "Person"
            personService.saveCommunication(componentState.detail).then((_) => {
                globalContext?.setSeverityType(Severity.Success)
                globalContext?.setNotificationMessage(t('patient.communication.savesuccess'))
                refreshCommunication(personId)
            })
            .catch(error => {
                console.log(error)
            })
        }
        else {
            handleIndividualChange(true, "communicationValidated")
        }
    }

    return (
        <CCard className="mh30rem">
            {
                allowAdd() && edit &&
                <CButton 
                    className="ml-1 header-add-new btn-main" 
                    size="sm" 
                    color="primary"
                    onClick={() => {
                        communicationDetail({dataSource: dataSourceValue})
                    }}
                >
                    {t('global.buttons.text.add')}
                </CButton> 
            }
            <CCardBody className='app-card-body'>
                <CRow>
                    {
                        (view || edit) && componentState.communicationModels.map((communication, index) => (
                            <CCol md={4} key={index}>
                                <CCard className="mb-4 grid-item patient-detail-form-input">
                                    <CCardBody>
                                        <CRow>
                                            <CCol md={8} className="text-center">
                                                <b>{getReferrenceTypeValue(references, communication.commTypeRefId)}</b><br/>
                                                {communication.commValue}<br/>
                                                <b>Is Preferred Communication: </b>
                                                <CFormCheck
                                                    checked={communication.isPreferredComm}
                                                    readOnly
                                                    disabled
                                                />
                                            </CCol>
                                            <CCol md={4}>
                                                {
                                                    edit &&
                                                    <>
                                                        <CButton
                                                            className='app-edit-btn me-1'
                                                            variant="outline"
                                                            shape="square"
                                                            size="sm"
                                                            onClick={() => {
                                                                communicationDetail(communication)
                                                            }}
                                                        >
                                                            {t('global.buttons.text.edit')}
                                                        </CButton>
                                                    </>
                                                }
                                                {allowDelete &&
                                                    <>
                                                        <CButton 
                                                            size="sm" 
                                                            color="danger" 
                                                            className="ms-1 app-delete-btn"
                                                            onClick={() => {
                                                                deleteCommunication(communication)
                                                            }}
                                                        >
                                                            {t('global.buttons.text.delete')}
                                                        </CButton>
                                                    </>
                                                }
                                            </CCol>
                                        </CRow>
                                    </CCardBody>
                                </CCard>
                            </CCol>
                        ))
                    }
                    <CModal backdrop="static" alignment='center' visible={componentState.showCommunicationDetail} onClose={closeCommunicationDetail}>
                        <ModalHeader titleCode='patient.communication.header' />
                        <CForm 
                            className="row g-3 mx-0"
                            noValidate
                            validated={componentState.communicationValidated}
                            onSubmit={handleCommunicationSubmit}
                        >
                            <CModalBody className='form-body'>        
                                <CRow>            
                                    <CCol md={6}>
                                        <SelectControl 
                                            inputId="communicationType" 
                                            options={componentState.commTypeList} 
                                            inputRequired 
                                            inputClassName='patient-detail-form-input'
                                            inputLabel={t('patient.communication.type')} 
                                            feedBackText={t('patient.communication.validation.type')} 
                                            defaultValue={componentState.commTypeRefId} 
                                            onChangeEvent={event => handleIndividualChange(event.target.value, "commTypeRefId")}
                                        />
                                        {
                                            componentState.communicationValidated && !componentState.typeValid &&
                                            <CFormFeedback invalid className="message-error">{t('patient.communication.validation.typeExist')}</CFormFeedback>
                                        }
                                    </CCol>
                                    <CCol md={6}>
                                        <FormControl disabled = {true} inputId="dataSource" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('patient.dataSource')} defaultValue={componentState.dataSource === "Altea" ? "Aarista" : componentState.dataSource} onChangeEvent={event => handleIndividualChange(event.target.value, "dataSource")}/>
                                    </CCol>
                                </CRow>
                                {
                                    componentState.commTypePhones.filter(c => componentState.commTypeRefId === c.value).length > 0 ?
                                    <CCol md={12}>                                
                                        <FormControl 
                                            inputClassName="form-control patient-detail-form-input" 
                                            inputId="phone" 
                                            inputRequired 
                                            feedBackText={t('patient.communication.validation.phoneNumber')} 
                                            inputLabel={t('patient.communication.phoneNumber')} 
                                            defaultValue={componentState.commValue} 
                                            mask="(999) 999-9999" 
                                            pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$" 
                                            onChangeEvent={event => handleIndividualChange(event.target.value, "commValue")}
                                        />
                                    </CCol> :
                                    componentState.commTypeEmails.filter(c => componentState.commTypeRefId === c.value).length > 0 ?
                                    <CCol md={12}>
                                        <FormControl 
                                            inputId="email" 
                                            inputType="email" 
                                            inputRequired 
                                            inputClassName='patient-detail-form-input'
                                            feedBackText={t('patient.communication.validation.emailAddress')} 
                                            inputLabel={t('patient.communication.emailAddress')} 
                                            defaultValue={componentState.commValue} 
                                            onChangeEvent={event => handleIndividualChange(event.target.value, "commValue")}
                                        />
                                    </CCol> :
                                    <CCol md={12}>
                                        <FormControl 
                                            inputId="emailOrPhone"  
                                            inputRequired 
                                            inputClassName='patient-detail-form-input'
                                            inputLabel={t('patient.communication.emailphone')} 
                                            feedBackText={t('patient.communication.validation.emailphone')} 
                                            defaultValue={componentState.commValue}
                                            onChangeEvent={event => handleIndividualChange(event.target.value, "commValue")}
                                        />
                                    </CCol>
                                }
                                <CCol xs={12} className="mt-3">
                                    <CFormCheck
                                        label={t('patient.communication.isPreferred')}
                                        checked={componentState.isPreferredComm}
                                        onChange={(e) => handleIndividualChange(e.target.checked, "isPreferredComm")}
                                    />
                                </CCol>
                            </CModalBody> 
                            <ModalFooter>
                                <>
                                    <CButton className='app-cancel-btn me-2' onClick={() => refreshCommunication(personId)}>{t('global.buttons.text.close')}</CButton>
                                    <CButton className='btn-main ms-2' type="submit">{t('global.buttons.text.update')}</CButton>
                                </>
                            </ModalFooter>                      
                        </CForm>
                    </CModal>
                </CRow>
            </CCardBody>
        </CCard>
    )
}
export default PatientCommunication;