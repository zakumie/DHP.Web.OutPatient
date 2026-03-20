import { useEffect, FormEvent } from 'react'
import { CRow, CCol, CForm, CButton, CFormFeedback, CModal, CModalBody, CCard, CCardBody } from '@coreui/react-pro'
import FormControl from "../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../components/form/SelectControl";
import configData from '../../config.json'
import PersonService from '../../services/PersonService'
import { Reference } from "../../services/ReferenceService";
import { getReferencesSelectOptionByType , getReferrenceTypeValue, HasUserPermission }  from '../../helpers/GlobalHelper'
import { t } from "i18next";
import { ModalFooter } from '../../components/modals/ModalFooter';
import { ModalHeader } from '../../components/modals/ModalHeader';
import { useMultiState } from '../../hooks/useMultiState';
import { Address } from '../../services/Models';
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { Severity } from '../../components/notifications/GeneralSnackBar';
import { dataSourceValue } from '../../constants/globalConstants';

interface PatientAddressProps {
    personId: string,
    references: Reference[]
}

function PatientAddress({ personId, references }: PatientAddressProps) {

    const initialPatientAddressState  = {
        dataSource:"",
        addressTypes: [] as SelectOption[],
        states: [] as SelectOption[],
        showAddressDetail: false,
        addressValidated: false,
        addrTypeRefId: "",
        street1: "",
        street2: "",
        city: "",
        state: "",
        zip: "",
        zip4: "",
        typeValid: true,
        isEdit: false,
        detail: {} as Address | Pick<Address, "personId">,
        addressList: [] as Address[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialPatientAddressState)
    const globalContext = useGlobalContext()
    const view = HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalContext?.Permissions);
    const edit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalContext?.Permissions);
    const allowDelete = HasUserPermission(configData.PERMISSIONS.DELETE_PATIENT, globalContext?.Permissions);
    useEffect(() => {
        handleMultipleChange({
            addressTypes: getReferencesSelectOptionByType(references,configData.REFERENCE_TYPES.ADDRESSTYPE),
            states: getReferencesSelectOptionByType(references,configData.REFERENCE_TYPES.STATES)
        })
        personService.getAddressByPerson(personId).then((response) => {       
            handleIndividualChange(response.data, "addressList")     
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);

    const refreshAddress = (personId: string) => {
        personService.getAddressByPerson(personId).then((response) => {
            handleIndividualChange(response.data, "addressList")     
            closeAddressDetail()
        })
    }

    const personService = new PersonService()

    const addressDetail = (item: Address | Pick<Address, "personId">, isEdit: boolean) =>{ 
        handleMultipleChange({
            detail: item,
            showAddressDetail: true,
            addressValidated: false,
            addrTypeRefId: (item as Address).addrTypeRefId ? (item as Address).addrTypeRefId.toString() : undefined,
            street1: (item as Address).street1,
            street2: (item as Address).street2,
            city: (item as Address).city,
            state: (item as Address).state,
            zip: (item as Address).zip,
            zip4: (item as Address).zip4,
            dataSource:(item as Address).dataSource,
            isEdit: isEdit
        })
    }

    const deleteAddress = (item: Address) =>{        
    // eslint-disable-next-line no-restricted-globals
        if (confirm(t('patient.address.confirmDelete'))){
            personService.deleteAddress(item.id!).then(() => {
                globalContext?.setSeverityType(Severity.Success)
                globalContext?.setNotificationMessage(t('patient.address.deletesuccess'))  
                refreshAddress(personId)
            })
        } 
    }

    const closeAddressDetail = () => handleIndividualChange(false, "showAddressDetail")

    const validateType = () => {       
        const valid = componentState.addressList.filter(c => c.addrTypeRefId === Number(componentState.addrTypeRefId) && c.id !== (componentState.detail as Address).id).length === 0 || componentState.addrTypeRefId === '' || componentState.addrTypeRefId == null;
        handleIndividualChange(valid, "typeValid");
        return valid;
    }

    const handleAddressSubmit = (event: FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget    
        event.preventDefault()
        event.stopPropagation()    
        if (form.checkValidity() && validateType()) {
            const {dataSource, addrTypeRefId, street1, street2, city, state, zip, zip4, detail } = componentState
            const addressRequest = detail as Address
            addressRequest.dataSource = dataSource;
            addressRequest.addrTypeRefId = Number(addrTypeRefId);
            addressRequest.street1 = street1;
            addressRequest.street2 = street2;
            addressRequest.city = city;
            addressRequest.state = state;
            addressRequest.zip = zip;
            addressRequest.zip4 = zip4;
            if(addressRequest.id === undefined){
                addressRequest.personId = personId
            }
            addressRequest.entityName = configData.ENTITYNAME.PERSON
            personService.saveAddress(addressRequest).then(() => {  
                globalContext?.setSeverityType(Severity.Success)
                globalContext?.setNotificationMessage(t('patient.address.savesuccess'))          
                refreshAddress(personId)
            })
            .catch((e) => {
                console.log(e)
            })
        }
        else {
            handleIndividualChange(true, "addressValidated")
        }
    }

    return (
        <CCard className="mh30rem">
            { edit &&
                <CRow className="header-add-new mb-3">
                    <CCol>
                        <CButton 
                            className="ml-1 header-add-new btn-main" 
                            size="sm" 
                            color="primary"
                            onClick={() => {
                                addressDetail({personId: personId,dataSource: dataSourceValue}, false)
                            }}
                        >
                            {t('global.buttons.text.add')}
                        </CButton> 
                    </CCol>
                </CRow>
            }
            <CCardBody className='app-card-body'>
                <CRow>
                    {
                        (view || edit) && componentState.addressList.map((address, index) => (
                            <CCol key={index} md={4}>
                                <CCard className="mb-4 grid-item patient-detail-form-input">
                                    <CCardBody style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '125px', overflow: 'hidden' }}>
                                        <CRow className="align-items-center w-100">
                                            <CCol md={9} className="text-center">
                                                <b>{getReferrenceTypeValue(references, address.addrTypeRefId)} Address</b>
                                                <div>{address.street1}</div>
                                                {address.street2 && <div>{address.street2}</div> }
                                                <div>
                                                    {address.city}, {getReferrenceTypeValue(references, Number(address.state))}
                                                    {address.zip}{address.zip4 && `-${address.zip4}`}
                                                </div>
                                            </CCol>
                                            <CCol md={3} className='d-flex flex-column gap-2 p-0' style={{width: 'max-content'}}>
                                                {
                                                    edit &&
                                                    <>
                                                        <CButton
                                                            color="primary app-edit-btn"
                                                            variant="outline"
                                                            shape="square"
                                                            size="sm"
                                                            onClick={() => {
                                                                addressDetail(address, true)
                                                            }}
                                                        >
                                                            {t('global.buttons.text.edit')}
                                                        </CButton>
                                                    </>
                                                }
                                                {
                                                    allowDelete &&
                                                    <>
                                                        <CButton 
                                                            size="sm" 
                                                            color="danger" 
                                                            className="app-delete-btn"
                                                            onClick={() => {
                                                                deleteAddress(address)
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
                    <CModal backdrop="static" alignment='center' size='lg' visible={componentState.showAddressDetail} onClose={closeAddressDetail}>
                        <ModalHeader titleCode={componentState.isEdit ? 'patient.address.editaddress' : 'patient.address.newaddress'} />
                        <CForm 
                            className="row g-3 mx-0" 
                            noValidate
                            validated={componentState.addressValidated}
                            onSubmit={handleAddressSubmit}
                        >
                            <CModalBody className='form-body'>
                                <CRow>
                                    <CCol md={6}>
                                        <SelectControl inputClassName='patient-detail-form-input' inputId="addressType" options={componentState.addressTypes} inputRequired feedBackText={t('patient.address.validation.addressTypeRequired')} inputLabel={t('patient.address.addressType')} defaultValue={componentState.addrTypeRefId} onChangeEvent={event => handleIndividualChange(event.target.value, "addrTypeRefId")}/>
                                        {
                                            componentState.addressValidated && !componentState.typeValid &&
                                            <CFormFeedback invalid className="message-error">{t('patient.address.validation.typeExistMessage')}</CFormFeedback>
                                        }
                                    </CCol>
                                    <CCol md={6}>
                                        <FormControl disabled = {true} inputId="dataSource" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('patient.dataSource')} defaultValue={componentState.dataSource === "Altea" ? "Aarista" : componentState.dataSource} onChangeEvent={event => handleIndividualChange(event.target.value, "dataSource")}/>
                                    </CCol>
                                    <CCol md={6}>
                                        <FormControl inputId="address1" inputClassName='mb-3 patient-detail-form-input' inputRequired feedBackText={t('patient.address.validation.addressLine1Required')} inputLabel={t('patient.address.addressLine1')} defaultValue={componentState.street1} onChangeEvent={event => handleIndividualChange(event.target.value, "street1")}/>
                                    </CCol>
                                    <CCol md={6}>                            
                                        <FormControl inputId="address2" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('patient.address.addressLine2')}  defaultValue={componentState.street2} onChangeEvent={event => handleIndividualChange(event.target.value, "street2")}/>
                                    </CCol>
                                    <CCol md={6}>
                                        <FormControl inputId="city" inputClassName='mb-3 patient-detail-form-input' inputRequired feedBackText={t('patient.address.validation.cityRequired')} inputLabel={t('patient.address.city')} defaultValue={componentState.city} onChangeEvent={event => handleIndividualChange(event.target.value, "city")}/>
                                    </CCol>
                                    <CCol md={6}>
                                        <SelectControl inputClassName='patient-detail-form-input' inputId="state" options={componentState.states} inputRequired feedBackText={t('patient.address.validation.stateRequired')} inputLabel={t('patient.address.state')} defaultValue={componentState.state} onChangeEvent={event => handleIndividualChange(event.target.value, "state")}/>
                                    </CCol>
                                    <CCol md={6}>
                                        <FormControl inputClassName="form-control patient-detail-form-input" inputId="zipcode" inputRequired feedBackText={t('patient.address.validation.zipRequired')} inputLabel={t('patient.address.zip')} mask="99999" pattern="[0-9]{5}$" defaultValue={componentState.zip} onChangeEvent={event => handleIndividualChange(event.target.value, "zip")}/>
                                    </CCol>
                                    <CCol md={6}>
                                        <FormControl inputClassName="form-control patient-detail-form-input" inputId="zipcode4" feedBackText={t('patient.address.validation.zip4')} inputLabel={t('patient.address.zip4')} mask="9999" pattern="[0-9]{4}$" defaultValue={componentState.zip4} onChangeEvent={event => handleIndividualChange(event.target.value, "zip4")}/>
                                    </CCol>   
                                </CRow>           
                            </CModalBody>     
                            <ModalFooter>
                                <>
                                    <CButton className='app-cancel-btn me-2' onClick={() => refreshAddress(personId)}>{t('global.buttons.text.close')}</CButton>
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

export default PatientAddress;