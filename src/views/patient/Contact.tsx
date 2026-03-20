import { useState, useEffect, useMemo } from 'react'
import { useSelector } from 'react-redux';
import {
    CRow,
    CCol,
    CButton,
    CCard,
    CCardBody,
} from '@coreui/react-pro'
import moment from 'moment';
import { t } from "i18next";

import { SelectOption } from "../../components/form/SelectControl";
import configData from '../../config.json'
import PersonService from '../../services/PersonService'
import { Reference } from "../../services/ReferenceService";
import { getReferrenceTypeValue,getReferencesSelectOptionByType }  from '../../helpers/GlobalHelper'
import { getAddressStateText, getAddressTypeText, getCity, getEmail, getEmailTypeText, getIsEmailPreferred, getIsPhonePreferred, getPhoneNumber, getPhoneTypeText, getStreet1, getStreet2, getZip } from '../../helpers/PatientHelper';
import { useMultiState } from '../../hooks/useMultiState';
import { dataSourceValue } from '../../constants/globalConstants';
import { KeyValuePair } from '../../services/AdministrationService';
import { ContactModal } from './modal/ContactModal';
import { useCheckUserPermissions } from 'hooks/useCheckUserPermission';
import { userSelector } from 'selectors/rootSelectors';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined';
import StarIcon from '@mui/icons-material/Star';

function Contact(props: {patient:any, personId: string, references: Reference[], personContacts: any[], orgId: string | undefined, refreshContact: (id: string) => Promise<void> }) {
    
    const initialContactState = {
        dataSource: "",
        addressTypes: [] as SelectOption[],
        states: [] as SelectOption[],
        preferCommunications: [] as SelectOption[],
        commTypeEmails: [] as SelectOption[],
        commTypePhones: [] as SelectOption[],
        showContactDetail: false,
        relationshipToPatients: [] as SelectOption[],
        firstName: "",
        lastName: "",
        middleName: "",
        isEmergencyContact: false,
        isGuarantor:false,
        authorizedRep: false,
        dob: "",
        relToPatientRefId: "",
        relReason: "",
        addrTypeRefId: "",
        street1: "",
        street2: "",
        city: "",
        state: "",
        zip: "",
        zip4: "",
        phoneType: "",
        phoneNumber: "",
        emailType: "",
        email: "",
        preferredCommRefId: "",
        isEdit: false
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialContactState)

    const [detail, setDetail] = useState<any>({
        contactPersonModel: {
            addressModels: [{}],
            communicationModels: [{},{}]
        }
    });

    const user = useSelector(userSelector)
    const dateFormat = user.claims.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;

    const [view, canEditPatient, allowDelete] = useCheckUserPermissions(["VIEW_PATIENT_DETAILS", "EDIT_PATIENT", "DELETE_PATIENT"])
    const canAddContact = useMemo(() => (props.patient.datasource === dataSourceValue) && canEditPatient, [props.patient.datasource, canEditPatient])

    useEffect(() => {
        handleMultipleChange({
            addressTypes: getReferencesSelectOptionByType(props.references, configData.REFERENCE_TYPES.ADDRESSTYPE),
            commTypeEmails: getReferencesSelectOptionByType(props.references, configData.REFERENCE_TYPES.COMMTYPEEMAIL),
            commTypePhones: getReferencesSelectOptionByType(props.references, configData.REFERENCE_TYPES.COMMTYPEPHONE),
            states: getReferencesSelectOptionByType(props.references, configData.REFERENCE_TYPES.STATES),
            relationshipToPatients: getReferencesSelectOptionByType(props.references, configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT)
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    

    const contactDetail = (item: any) =>{   
        setDetail(item);
        handleIndividualChange(true, "showContactDetail")
    }

    const refreshContact = () => {
        props.refreshContact(props.personId);
        closeContactDetail()
    }
    const personService = new PersonService()  
   
    const deleteContact = (item:any) =>{        
        // eslint-disable-next-line no-restricted-globals
        if (confirm(t('patient.contact.confirmDelete'))){
            personService.deleteContact(item.id).then((_) => {
                refreshContact();
            })
        } 
    }

    const closeContactDetail = () => handleIndividualChange(false, "showContactDetail")

    return (
        <CCard className="mh30rem">
            {
                canAddContact &&
                <CRow className="header-add-new">
                    <CCol>
                        <CButton className="ml-1 header-add-new btn-main" size="sm" color="primary"
                            onClick={() => {
                                contactDetail({
                                    dataSource: dataSourceValue,
                                    contactPersonModel:{
                                        addressModels:[{}],
                                        communicationModels:[{},{}]
                                    }
                                })
                                handleIndividualChange(false, "isEdit")
                            }}
                            >
                        {t('global.buttons.text.add')}</CButton>
                    </CCol>
                </CRow>
            }
            <CCardBody>
                <CRow className='w-100'>
                    {
                        (view || canEditPatient) &&
                        <CCol md={12}>
                            <CRow className='w-100'>
                            {
                                props.personContacts.map(item => (
                                    <CCol md={6}>
                                        <div key={item.id} style={{
                                            borderRadius: "4px",
                                            border: "1px solid #E6EAF2",
                                            background: "#FFFFFF",
                                            padding: "12px",
                                            marginBottom: "12px"
                                        }}>
                                            <CRow>
                                                <CCol xs={12}>
                                                    <div className='d-flex align-items-center justify-content-between'>
                                                        <b style={{ fontSize: "14px" }}>Contact: {getReferrenceTypeValue(props.references, item.relToPatientRefId)}</b>
                                                        <div className='d-flex' style={{ gap: "6px" }}>
                                                            {
                                                                canEditPatient && 
                                                                <CreateOutlinedIcon 
                                                                    style={{ color: "#6B7A99", cursor: "pointer" }} 
                                                                    sx={{ width: "14px", height: "14px" }} 
                                                                    onClick={() => {
                                                                        contactDetail(item); 
                                                                        handleIndividualChange(true, "isEdit");
                                                                    }}
                                                                />
                                                            }
                                                            {
                                                                allowDelete && 
                                                                <DeleteOutlineIcon 
                                                                    style={{ color: "#FF0000", cursor: "pointer" }} 
                                                                    sx={{ width: "14px", height: "14px" }}
                                                                    onClick={() => deleteContact(item)}
                                                                />
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className='d-flex flex-wrap' style={{ gap: "12px", marginTop: "12px" }}>
                                                        <div className='d-flex align-items-center' style={{ gap: "2px" }}>
                                                            {
                                                                item.isEmergencyContact ? <CheckIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#279500" }}/> : <CloseIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#A6B1C8" }}/>
                                                            }
                                                            <span style={{ fontWeight: "bold", color: item.isEmergencyContact ? "#279500" : "#A6B1C8" }}>{t('patient.contact.isEmergencyContact')}</span>
                                                        </div>
                                                        <div className='d-flex align-items-center' style={{ gap: "2px" }}>
                                                            {
                                                                item.isGuarantor ? <CheckIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#279500" }}/> : <CloseIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#A6B1C8" }}/>
                                                            }
                                                            <span style={{ fontWeight: "bold", color: item.isGuarantor ? "#279500" : "#A6B1C8" }}>{t('patient.contact.isGuarantor')}</span>
                                                        </div>
                                                        <div className='d-flex align-items-center' style={{ gap: "2px" }}>
                                                            {
                                                                item.authorizedRep ? <CheckIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#279500" }}/> : <CloseIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#A6B1C8" }}/>
                                                            }
                                                            <span style={{ fontWeight: "bold", color: item.authorizedRep ? "#279500" : "#A6B1C8" }}>{t('patient.contact.isAuthorizedRepresentative')}</span>
                                                        </div>
                                                    </div>
                                                </CCol>
                                            </CRow>
                                            <hr/>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.detail.firstName')}: </span><span>{item.contactPersonModel.firstname}</span>
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.detail.lastName')}: </span><span>{item.contactPersonModel.lastname}</span>
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.detail.middleName')}: </span><span>{item.contactPersonModel.middlename}</span>
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.detail.dateOfBirth')}: </span><span>{moment(item.contactPersonModel.dob).format(dateFormat)}</span>
                                                </CCol>
                                            </CRow>
                                            <hr/>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.communication.phoneType')}: </span>
                                                    <span>{getPhoneTypeText(item.contactPersonModel.communicationModels, props.references)}</span>
                                                    {getIsPhonePreferred(item.contactPersonModel.communicationModels, item.contactPersonModel.preferredcommrefid) && <StarIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#FFC562" }}/>}
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.communication.phoneNumber')}: </span>
                                                    <span>{getPhoneNumber(item.contactPersonModel.communicationModels)}</span>
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.communication.emailType')}: </span>
                                                    <span>{getEmailTypeText(item.contactPersonModel.communicationModels, props.references)}</span>
                                                    {getIsEmailPreferred(item.contactPersonModel.communicationModels, item.contactPersonModel.preferredcommrefid) && <StarIcon sx={{ width: "12px", height: "12px" }} style={{ color: "#FFC562" }}/>}
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.communication.emailAddress')}: </span>
                                                    <span>{getEmail(item.contactPersonModel.communicationModels)}</span>
                                                </CCol>
                                            </CRow>
                                            <hr/>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.address.addressType')}: </span>
                                                    <span>{getAddressTypeText(item.contactPersonModel.addressModels, props.references)}</span>
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.address.addressLine1')}: </span>
                                                    <span>{getStreet1(item.contactPersonModel.addressModels)}</span>
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.address.addressLine2')}: </span>
                                                    <span>{getStreet2(item.contactPersonModel.addressModels)}</span>
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.address.city')}: </span>
                                                    <span>{getCity(item.contactPersonModel.addressModels)}</span>
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.address.state')}: </span>
                                                    <span>{getAddressStateText(item.contactPersonModel.addressModels, props.references)}</span>
                                                </CCol>
                                                <CCol xs={6}>
                                                    <span style={{ color: "#6B7A99" }}>{t('patient.address.zip')}: </span>
                                                    <span>{getZip(item.contactPersonModel.addressModels)}</span>
                                                </CCol>
                                            </CRow>
                                        </div>
                                    </CCol>
                                ))
                            }
                            </CRow>
                        </CCol>
                    }
                    <ContactModal visible={componentState.showContactDetail} setVisible={newIsVisible => handleIndividualChange(newIsVisible, "showContactDetail")} isEdit={componentState.isEdit} personId={props.personId} fetchContacts={props.refreshContact} initialState={detail}/>          
                </CRow>
            </CCardBody>
        </CCard>
    )
    
}
export default Contact;