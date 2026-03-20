import { CCol, CForm, CFormCheck, CModal, CModalBody, CRow } from "@coreui/react-pro"
import { ModalFooter } from "components/modals/ModalFooter";
import { ModalHeader } from "components/modals/ModalHeader";
import { useService } from "contexts/ServicesContext";
import { getReferencesByType, getReferenceTypeId } from "helpers/GlobalHelper";
import { t } from "i18next";
import { FormEvent, useEffect, useMemo, useState } from "react"
import ReferenceService, { Reference } from "services/ReferenceService";
import configData from "config.json"
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import InputMask from 'react-input-mask';
import MultiDatePicker from "react-multi-date-picker"
import InputIcon from "react-multi-date-picker/components/input_icon";
import PersonService from "services/PersonService";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";

interface ContactModalProps {
    visible: boolean;
    setVisible: (isVisible: boolean) => void;
    isEdit: boolean;
    personId: string;
    fetchContacts: (id: string) => Promise<any>
    initialState: any;
}

export const ContactModal = ({ visible, setVisible, isEdit, personId, fetchContacts, initialState }: ContactModalProps) => {

    const [contactModalValidated, setContactModalValidated] = useState(false)

    const [dataSource, setDataSource] = useState("")

    const [relationshipReason, setRelationshipReason] = useState("")
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [middleName, setMiddleName] = useState("")
    const [dateOfBirth, setDateOfBirth] = useState(new Date())

    const [phoneNumber, setPhoneNumber] = useState("")
    const [email, setEmail] = useState("")

    const [addressLine1, setAddressLine1] = useState("")
    const [addressLine2, setAddressLine2] = useState("")
    const [city, setCity] = useState("")
    const [zip, setZip] = useState("")
    const [zip4, setZip4] = useState("")

    const [isEmergencyContact, setIsEmergencyContact] = useState(false)
    const [isGuarantor, setIsGuarantor] = useState(false)
    const [isAuthorizedRepresentative, setIsAuthorizedRepresentative] = useState(false)

    const [isLoading, setIsLoading] = useState(false)

    // Select Options
    const [references, setReferences] = useState<Reference[]>([])
    const [addressTypes, setAddressTypes] = useState<Reference[]>([])
    const [states, setStates] = useState<Reference[]>([])
    const [emailCommunicationTypes, setEmailCommunicationTypes] = useState<Reference[]>([])
    const [phoneCommunicationTypes, setPhoneCommunicationTypes] = useState<Reference[]>([])
    const [relationshipToPatientTypes, setRelationshipToPatientTypes] = useState<Reference[]>([])

    const [selectedRelationshipToPatient, setSelectedRelationshipToPatient] = useState("")
    const [selectedState, setSelectedState] = useState("")
    const [selectedAddressType, setSelectedAddressType] = useState("")
    const [selectedPhoneCommunicationType, setSelectedPhoneCommunicationType] = useState("")
    const [selectedEmailCommunicationType, setSelectedEmailCommunicationType] = useState("")
    const [preferredCommRefId, setPreferredCommRefId] = useState("")

    const [item, setItem] = useState<any>({
        contactPersonModel:{
            addressModels:[{}],
            communicationModels:[{},{}]
        }
    });

    const referenceService = useService(ReferenceService);
    const personService = useService(PersonService);
    const alert = useAlert()

    useEffect(() => {
        const fetchReferencesAndSelectOptions = async () => {
            const references = await referenceService.GetReferences();
            const addressTypes = getReferencesByType(references, configData.REFERENCE_TYPES.ADDRESSTYPE)
            const states = getReferencesByType(references, configData.REFERENCE_TYPES.STATES)
            const emailCommunicationTypes = getReferencesByType(references, configData.REFERENCE_TYPES.COMMTYPEEMAIL)
            const phoneCommunicationTypes = getReferencesByType(references, configData.REFERENCE_TYPES.COMMTYPEPHONE)
            const relationshipToPatientTypes = getReferencesByType(references, configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT)
            setReferences(references)
            setAddressTypes(addressTypes)
            setStates(states)
            setEmailCommunicationTypes(emailCommunicationTypes)
            setPhoneCommunicationTypes(phoneCommunicationTypes)
            setRelationshipToPatientTypes(relationshipToPatientTypes)
        }
        fetchReferencesAndSelectOptions()
    }, [referenceService])

    const isContactReasonRequired = useMemo(() => Number(selectedRelationshipToPatient) === getReferenceTypeId(references, configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT_POA, configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT), [references, selectedRelationshipToPatient])
    const isContactEmailRequired = useMemo(() => Number(selectedEmailCommunicationType) > 0, [selectedEmailCommunicationType])
    const isContactEmailTypeRequired = useMemo(() => email.length > 0, [email])
    const isContactPhoneNumberRequired = useMemo(() => isEmergencyContact || Number(selectedPhoneCommunicationType) > 0, [isEmergencyContact, selectedPhoneCommunicationType]);
    const isContactPhoneTypeRequired = useMemo(() => isEmergencyContact || phoneNumber.length > 0, [isEmergencyContact, phoneNumber])
    const isAddressTypeSelected = useMemo(() => Number(selectedAddressType) > 0, [selectedAddressType])

    const preferredCommunicationMethods = useMemo(() => {
        return references.filter(ref => ref.id === Number(selectedEmailCommunicationType) || ref.id === Number(selectedPhoneCommunicationType))
    }, [selectedEmailCommunicationType, selectedPhoneCommunicationType, references])

    useEffect(() => {
        if (visible) {
            const communicationModels = [];
            const phone = initialState.contactPersonModel.communicationModels.find((c: any) => phoneCommunicationTypes.find(pct => pct.id === c.commTypeRefId));
            communicationModels.push(phone ?? {})
            const email = initialState.contactPersonModel.communicationModels.find((c: any) => emailCommunicationTypes.find(ect => ect.id === c.commTypeRefId));
            communicationModels.push(email ?? {})
            initialState.contactPersonModel.communicationModels = communicationModels
            setItem(initialState);
            const address = initialState.contactPersonModel.addressModels.length > 0 ? initialState.contactPersonModel.addressModels[0] : {};
            setDataSource(initialState.dataSource)
            setContactModalValidated(false)
            setFirstName(initialState.contactPersonModel.firstname)
            setLastName(initialState.contactPersonModel.lastname)
            setMiddleName(initialState.contactPersonModel.middlename)
            setIsEmergencyContact(initialState.isEmergencyContact)
            setIsGuarantor(initialState.isGuarantor)
            setIsAuthorizedRepresentative(initialState.authorizedRep)
            setDateOfBirth(new Date(initialState.contactPersonModel.dob))
            setSelectedRelationshipToPatient(initialState.relToPatientRefId)
            setRelationshipReason(initialState.relReason)
            setPreferredCommRefId(initialState.contactPersonModel.preferredcommrefid)
            setSelectedPhoneCommunicationType(phone ? phone.commTypeRefId : "")
            setPhoneNumber(phone ? phone.commValue : "")
            setSelectedEmailCommunicationType(email ? email.commTypeRefId : "")
            setEmail(email ? email.commValue : "")
            setSelectedAddressType(address.addrTypeRefId ?? "")
            setAddressLine1(address.street1 ?? "")
            setAddressLine2(address.street2 ?? "")
            setCity(address.city ?? "")
            setSelectedState(address.state ?? "")
            setZip(address.zip ?? "")
            setZip4(address.zip4 ?? "")
        }
    }, [visible, initialState])

    const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget    
        event.preventDefault()
        event.stopPropagation()    
        if (form.checkValidity()) {
            const request: any = item
            if (request.id === undefined) {
                request.personId = personId;
            }
            request.isGuarantor = isGuarantor;
            request.authorizedRep = isAuthorizedRepresentative;
            request.dataSource = dataSource;
            request.contactPersonModel.firstname = firstName;
            request.contactPersonModel.lastname = lastName;
            request.contactPersonModel.middlename = middleName;                     
            request.contactPersonModel.preferredcommrefid = preferredCommRefId;
            request.contactPersonModel.dob = dateOfBirth ?? new Date();
            request.isEmergencyContact = isEmergencyContact;
            request.relToPatientRefId = selectedRelationshipToPatient;
            request.relReason = relationshipReason;
            request.contactPersonModel.addressModels = [];
            if (isAddressTypeSelected) {
                request.contactPersonModel.addressModels.push({
                    addrTypeRefId: selectedAddressType,
                    street1: addressLine1,
                    street2: addressLine2,
                    city,
                    state: selectedState,
                    zip,
                    zip4
                })
            }
            request.contactPersonModel.communicationModels = [];
            if (Number(selectedPhoneCommunicationType) > 0) {
                request.contactPersonModel.communicationModels.push({commTypeRefId: selectedPhoneCommunicationType, commValue: phoneNumber});
            }
            if (Number(selectedEmailCommunicationType) > 0) {
                request.contactPersonModel.communicationModels.push({commTypeRefId: selectedEmailCommunicationType, commValue: email});
            }         
            try {
                setIsLoading(true)
                const _ = await personService.saveContact(request)
                await fetchContacts(personId)
                setIsLoading(false)
                alert(Severity.Success, "Contact information saved successfully.")
                setVisible(false)
            } catch (e) {
                alert(Severity.Error, "There was an issue saving the contact information.")
                setIsLoading(false)
                console.log(e)
            }
        } else {
            setContactModalValidated(true)
        }
    }

    return (
        <CModal alignment='center' size="lg" backdrop="static" visible={visible} onClose={() => setVisible(false)}>
            <ModalHeader titleCode={isEdit ? 'patient.contact.editcontact' : 'patient.contact.newcontact'} />
                <CForm 
                    className="row g-3 mx-0"
                    noValidate
                    validated={contactModalValidated}
                    onSubmit={handleContactSubmit}
                > 
                <CModalBody className='form-body'>        
                    <CRow>
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.contact.relationshipToPatient')} *</span>
                            <SelectDropdown value={selectedRelationshipToPatient} required onChange={e => setSelectedRelationshipToPatient(e.target.value)}>
                                <option value="" key="relationship-patient-id">{t('global.multiselect.placeholder')}</option>
                                {
                                    relationshipToPatientTypes.map(relationship => <option value={relationship.id} key={relationship.id}>{relationship.text}</option>)
                                }
                            </SelectDropdown>
                        </CCol>
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.contact.relReason')} {isContactReasonRequired && "*"}</span>
                            <input className="macro-text-area" id="relationshipReason" required={isContactReasonRequired} value={relationshipReason} onChange={e => setRelationshipReason(e.target.value)}/>
                        </CCol>
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.dataSource')}</span>
                            <input className="macro-text-area" id="dataSource" disabled value={dataSource === "Altea" ? "Aarista" : dataSource} onChange={e => setDataSource(e.target.value)} />
                        </CCol>    
                    </CRow>
                    <CRow className="mt-3">
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.detail.firstName')} *</span>
                            <input className="macro-text-area" id="firstName" required value={firstName} onChange={e => setFirstName(e.target.value)}/>
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.detail.lastName')} *</span>
                            <input className="macro-text-area" id="lastName" required value={lastName} onChange={e => setLastName(e.target.value)}/>
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.detail.middleName')}</span>
                            <input className="macro-text-area" id="middleName" value={middleName} onChange={e => setMiddleName(e.target.value)}/>
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.detail.dateOfBirth')} *</span>
                            <MultiDatePicker
                                render={<InputIcon/>}
                                value={dateOfBirth}
                                required
                                containerClassName="dob-calendar"
                                maxDate={new Date()}
                                onChange={newValue => setDateOfBirth(newValue?.toDate() ?? new Date())}
                            />
                        </CCol>
                    </CRow>
                    <CRow className="mt-3">
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.communication.phoneType')} {isContactPhoneTypeRequired && "*"}</span>
                            <SelectDropdown value={selectedPhoneCommunicationType} required={isContactPhoneTypeRequired} onChange={e => setSelectedPhoneCommunicationType(e.target.value)}>
                                <option value="" key="phone-comm-id">{t('global.multiselect.placeholder')}</option>
                                {
                                    phoneCommunicationTypes.map(phoneCommunicationType => <option value={phoneCommunicationType.id} key={phoneCommunicationType.id}>{phoneCommunicationType.value}</option>)
                                }
                            </SelectDropdown>
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.communication.phoneNumber')} {isContactPhoneNumberRequired && "*"}</span>
                            <InputMask className="macro-text-area" id="phoneNumber" placeholder={t('global.labels.mobilephonenumber')} mask="(999) 999-9999" pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$" alwaysShowMask={false} required={isContactPhoneNumberRequired} onChange={e => setPhoneNumber(e.target.value)} value={phoneNumber} />
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.communication.emailType')} {selectedEmailCommunicationType && "*"}</span>
                            <SelectDropdown required={isContactEmailTypeRequired} value={selectedEmailCommunicationType} onChange={e => setSelectedEmailCommunicationType(e.target.value)}>
                                <option value="" key="email-comm-id">{t('global.multiselect.placeholder')}</option>
                                {
                                    emailCommunicationTypes.map(emailCommunicationType => <option value={emailCommunicationType.id} key={emailCommunicationType.id}>{emailCommunicationType.value}</option>)
                                }
                            </SelectDropdown>
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.communication.emailAddress')} {isContactEmailRequired && "*"}</span>
                            <input className="macro-text-area" id="email" required={isContactEmailRequired} value={email} onChange={e => setEmail(e.target.value)}/>
                        </CCol>
                    </CRow>
                    <CRow className="mt-3">
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.communication.preferredCommunication')} *</span>
                            <SelectDropdown required value={preferredCommRefId} onChange={e => setPreferredCommRefId(e.target.value)}>
                                <option value="" key="preferred-comm-id">{t('global.multiselect.placeholder')}</option>
                                {
                                    preferredCommunicationMethods.map(method => <option value={method.id} key={method.id}>{method.value}</option>)
                                }
                            </SelectDropdown>
                        </CCol>
                        <CCol xs={8} className="d-flex align-items-center" style={{ gap: "12px" }}>
                            <CFormCheck
                                label="Emergency Contact"
                                checked={isEmergencyContact}
                                onChange={(e) => setIsEmergencyContact(e.target.checked)}
                            />
                            <CFormCheck
                                label="Guarantor"
                                checked={isGuarantor}
                                onChange={(e) => setIsGuarantor(e.target.checked)}
                            />
                            <CFormCheck
                                label="Authorized Delegate"
                                checked={isAuthorizedRepresentative}
                                onChange={(e) => setIsAuthorizedRepresentative(e.target.checked)}
                            />
                        </CCol>
                    </CRow>
                    <CRow className="mt-3">
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.addressType')}</span>
                            <SelectDropdown value={selectedAddressType} onChange={e => setSelectedAddressType(e.target.value)}>
                                <option value="" key="addr-type-id">{t('global.multiselect.placeholder')}</option>
                                {
                                    addressTypes.map(addressType => <option value={addressType.id} key={addressType.id}>{addressType.value}</option>)
                                }
                            </SelectDropdown>
                        </CCol>
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.addressLine1')} {isAddressTypeSelected && "*"}</span>
                            <input className="macro-text-area" id="addressLine1" required={isAddressTypeSelected} value={addressLine1} onChange={e => setAddressLine1(e.target.value)}/>
                        </CCol>
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.addressLine2')}</span>
                            <input className="macro-text-area" id="addressLine2" value={addressLine2} onChange={e => setAddressLine2(e.target.value)}/>
                        </CCol>
                    </CRow>
                    <CRow className="mt-3">
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.city')} {isAddressTypeSelected && "*"}</span>
                            <input className="macro-text-area" id="city" required={isAddressTypeSelected} value={city} onChange={e => setCity(e.target.value)}/>
                        </CCol>
                        <CCol xs={4}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.state')} {isAddressTypeSelected && "*"}</span>
                            <SelectDropdown value={selectedState} required={isAddressTypeSelected} onChange={e => setSelectedState(e.target.value)}>
                                <option value="" key="state-id">{t('global.multiselect.placeholder')}</option>
                                {
                                    states.map(state => <option value={state.id} key={state.id}>{state.text}</option>)
                                }
                            </SelectDropdown>
                        </CCol>
                        <CCol xs={2}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.zip')} {isAddressTypeSelected && "*"}</span>
                            <input className="macro-text-area" id="zip" required={isAddressTypeSelected} value={zip} onChange={e => setZip(e.target.value)}/>
                        </CCol>
                        <CCol xs={2}>
                            <span style={{ color: "#6B7A99" }}>{t('patient.address.zip4')}</span>
                            <input className="macro-text-area" id="zip4" value={zip4} onChange={e => setZip4(e.target.value)}/>
                        </CCol>
                    </CRow>
                </CModalBody>
                <ModalFooter>
                    <>
                        {/* <CButton className='app-cancel-btn me-2' onClick={refreshContact}>{t('global.buttons.text.close')}</CButton> */}
                        <TertiaryButton className="me-2" type="button" onClick={() => setVisible(false)}>{t('global.buttons.text.close')}</TertiaryButton>
                        <PrimaryLoadingButton loading={isLoading} disabled={isLoading} className="ms-2" type="submit">{t('global.buttons.text.update')}</PrimaryLoadingButton>
                    </>
                </ModalFooter> 
            </CForm>
        </CModal>
    )

}