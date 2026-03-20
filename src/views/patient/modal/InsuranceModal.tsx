import { CCol, CForm, CFormFeedback, CModal, CModalBody, CRow } from "@coreui/react-pro";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { ModalFooter } from "components/modals/ModalFooter";
import { ModalHeader } from "components/modals/ModalHeader";
import { useService } from "contexts/ServicesContext";
import { t } from "i18next";
import { FormEvent, useEffect, useMemo, useState } from "react";
import ReferenceService, { Reference, ReferenceCarrier } from "services/ReferenceService";
import configData from "config.json"
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import InputMask from 'react-input-mask';
import { SelectOption } from "components/form/SelectControl";
import moment from "moment";
import PersonService, { PersonInsurance } from "services/PersonService";
import { useAlerts } from "hooks/useAlert";
import { dataSourceValue } from "constants/globalConstants";
import { AlertContainer } from "components/containers/AlertContainer";
import { IdentityError } from "helpers/ErrorsHelper";
import { InsuranceCommunicationType } from "constants/enums";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";
import { useCurrentUser } from "modules/current-user";
import { toUTCMidnight } from "helpers/GlobalHelper";

interface InsuranceModalProps {
    visible: boolean;
    setVisible: (isVisible: boolean) => void;
    isEdit: boolean;
    personId: string;
    personContacts: any[];
    refreshInsurance: (personId: string) => Promise<void>;
    initialState: any;
    insuranceModels: PersonInsurance[];
    policyHolders: SelectOption[];
    carriers?: ReferenceCarrier[];
    modalMode?: boolean;
}

export const InsuranceModal = ({ visible, setVisible, isEdit, personId, personContacts, carriers, modalMode = true, refreshInsurance, initialState, insuranceModels, policyHolders }: InsuranceModalProps) => {

    const user = useCurrentUser();
    const [insuranceModalValidated, setInsuranceModalValidated] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const [insuranceTypeReferences, setInsuranceTypeReferences] = useState<Reference[]>([])
    const [selectedInsuranceTypeRefId, setSelectedInsuranceTypeRefId] = useState("")
    const [payerTypeReferences, setPayerTypeReferences] = useState<Reference[]>([])
    const [selectedPayerTypeRefId, setPayerTypeRefId] = useState("")
    const [payerName, setPayerName] = useState("")
    const [carrierReferences, setCarrierReferences] = useState<ReferenceCarrier[]>(carriers ? carriers : [])
    const [insuranceNames, setInsuranceNames] = useState<ReferenceCarrier[]>([])
    const [insuranceNameRefId, setInsuranceNameRefId] = useState("")
    const [insuranceName, setInsuranceName] = useState("")
    const [city, setCity] = useState("")
    const [state, setState] = useState("")
    const [zip, setZip] = useState("")
    const [zip4, setZip4] = useState("")
    const [street1, setStreet1] = useState("")
    const [groupNumber, setGroupNumber] = useState("")
    const [policyNumber, setPolicyNumber] = useState("")
    const [stateReferences, setStateReferences] = useState<Reference[]>([])

    const [effectiveDate, setEffectiveDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [priorAuthorization, setPriorAuthorization] = useState("");

    // Policy Holder State
    const [policyHolderFirstName, setPolicyHolderFirstName] = useState("")
    const [policyHolderLastName, setPolicyHolderLastName] = useState("")
    const [policyHolderMiddleName, setPolicyHolderMiddleName] = useState("")
    const [policyHolderDOB, setPolicyHolderDOB] = useState<Date | null>(null)
    const [policyHolderValid, setPolicyHolderValid] = useState(false);
    const [policyHolderId, setPolicyHolderId] = useState("")
    const [relationshipToInsuredRefId, setRelationshipToInsuredRefId] = useState("")
    const [relationshipToInsuredPersonId, setRelationshipToInsuredPersonId] = useState("")

    const [phoneType, setPhoneType] = useState("")
    const [phoneNumber, setPhoneNumber] = useState("") 
    const [emailType, setEmailType] = useState("")
    const [email, setEmail] = useState("")
    const [commTypeEmails, setCommTypeEmails] = useState<Reference[]>([])
    const [commTypePhones, setCommTypePhones] = useState<Reference[]>([])

    const requiredInsurancePhoneNumber = useMemo(() => Number(phoneType) > 0, [phoneType])
    const requiredInsurancePhoneType = useMemo(() => phoneNumber.length > 0, [phoneNumber])
    const requiredInsuranceEmail = useMemo(() => Number(emailType) > 0, [emailType])
    const requiredInsuranceEmailType = useMemo(() => email.length > 0, [email])

    const [dataSource, setDataSource] = useState("")

    const [insuranceAddressTypes, setInsuranceAddressTypes] = useState<Reference[]>([])
    const [insuranceAddressTypeRefId, setInsuranceAddressTypeRefId] = useState("")

    // Address States
    const [street2, setStreet2] = useState("")

    const [rxBin, setRxBin] = useState("")

    const [item, setItem] = useState<any>({
        addressModels: [{}],
        communicationModels: [{}, {}]
    });

    const [errors, setErrors] = useState<IdentityError[]>([])

    const referenceService = useService(ReferenceService)
    const personService = useService(PersonService)
    const { showSuccess, showError } = useAlerts()

    const updatePolicyHolderId = (value: string) => {
        setRelationshipToInsuredRefId(value.split('&')[0])
        setRelationshipToInsuredPersonId(value.split('&')[1])
        setPolicyHolderId(value)
    }

    useEffect(() => {
        if (visible) {
            setItem(initialState)
            setInsuranceModalValidated(false);
            const initialId = (initialState.relToInsuredPersonId !== undefined && initialState.relToInsuredPersonId !== null) ? `${initialState.relToInsuredRefId}&${initialState.relToInsuredPersonId}` : `${configData.RELATIONSHIP_TO_PATIENT_SELF_REF_ID}&${personId}`
            setPolicyHolderId(initialId)
            setRelationshipToInsuredPersonId((initialState.relToInsuredPersonId !== undefined && initialState.relToInsuredPersonId !== null) ? initialState.relToInsuredPersonId : personId)
            setRelationshipToInsuredRefId((initialState.relToInsuredPersonId !== undefined && initialState.relToInsuredPersonId !== null) ?  initialState.relToInsuredRefId : configData.RELATIONSHIP_TO_PATIENT_SELF_REF_ID)
            setInsuranceName(initialState.insuranceName)
            setInsuranceNameRefId(carrierReferences.find(element => element.insuranceName === initialState.insuranceName)?.id ?? "")
            setSelectedInsuranceTypeRefId(initialState.insuranceTypeRefId)
            setEffectiveDate(initialState.effectiveDate !== undefined ? new Date(moment(initialState.effectiveDate).format()) : null)
            setEndDate(initialState.endDate ? new Date(moment(initialState.endDate).format()) : null)
            setRxBin(initialState.rxBin)
            setPolicyNumber(initialState.policyNumber)
            setGroupNumber(initialState.groupNumber)
            setDataSource(initialState.dataSource)
            const addressModel = initialState.addressModels.length > 0 ? initialState.addressModels[0] : undefined
            setInsuranceAddressTypeRefId(addressModel ? addressModel.addrTypeRefId : "")
            setStreet1(addressModel ? addressModel.street1 : "")
            setStreet2(addressModel ? addressModel.street2 : "")
            setCity(addressModel ? addressModel.city : "")
            setState(addressModel ? addressModel.state : "")
            setZip(addressModel ? addressModel.zip : "")
            setZip4(addressModel ? addressModel.zip4 : "")
            const email = initialState.communicationModels.find((c: any) => commTypeEmails.find(cte => cte.id === c.commTypeRefId))
            const phone = initialState.communicationModels.find((c: any) => commTypePhones.find(cte => cte.id === c.commTypeRefId))
            setPhoneType(phone ? phone.commTypeRefId : "")
            setPhoneNumber(phone?.commValue ?? "")
            setEmailType(email ? email.commTypeRefId : "")
            setEmail(email ? email.commValue : "")
            setPayerTypeRefId(initialState.payerTypeRefId)
            setPayerName(initialState.payerName)
            setPolicyHolderFirstName(initialState.policyHolderFirstName)
            setPolicyHolderLastName(initialState.policyHolderLastName)
            setPolicyHolderMiddleName(initialState.policyHolderMiddleName)
            setPolicyHolderDOB(initialState.policyHolderDOB !== undefined && initialState.policyHolderDOB !== null ? new Date(moment(initialState.policyHolderDOB).format()) : null)
            setIsLoading(false)
            setPriorAuthorization(initialState.priorAuthorization)
            setErrors([])
        }
    }, [visible, initialState, carrierReferences, commTypeEmails, commTypePhones, personId])

    useEffect(() => {
        const fetchReferences = async () => {
            const [insuranceTypes, payerTypes, carrierReferences, stateReferences, commTypeEmails, commTypePhones, insuranceAddressTypes] = await Promise.all([
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.INSURANCETYPE), 
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.PAYERTYPE),
                carriers ? carriers : referenceService.GetRefCarriers(),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.STATES),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.COMMTYPEEMAIL),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.INSPHONETYPE),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.INSADDRTYPE),
            ]);
            const insuranceNames = carrierReferences.filter(el => el.isActive).sort((a, b) => a.carrierName.toLowerCase().localeCompare(b.carrierName.toLowerCase()))
            setInsuranceTypeReferences(insuranceTypes);
            setPayerTypeReferences(payerTypes);
            setCarrierReferences(carrierReferences)
            setInsuranceNames(insuranceNames)
            setInsuranceName(insuranceNames[0].insuranceName)
            setInsuranceNameRefId(insuranceNames[0].id)
            setStateReferences(stateReferences)
            setCommTypeEmails(commTypeEmails)
            setCommTypePhones(commTypePhones)
            setInsuranceAddressTypes(insuranceAddressTypes)
        }
        fetchReferences();
    }, [referenceService])

    const validatePolicyHolder = () => {    
        const valid = personContacts.filter(c => c.contactPersonModel.id === relationshipToInsuredPersonId && c.relToPatientRefId === Number(relationshipToInsuredRefId)).length > 0 || relationshipToInsuredPersonId === personId || policyHolderId === "";
        setPolicyHolderValid(valid);
        return valid;
    }

    const duplicateInsuranceTypeMessage = useMemo(() => {
        const insuranceTypeName = insuranceTypeReferences.find(i => i.id === Number(selectedInsuranceTypeRefId))?.value ?? ""
        return `${t('patient.insurance.confirmation.alreadyInsuranceType')} '${insuranceTypeName}'.`
    }, [insuranceTypeReferences, selectedInsuranceTypeRefId])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget    
        event.preventDefault()
        event.stopPropagation()    
        if (validatePolicyHolder() && effectiveDate != null && form.checkValidity()) {
            const errors = handleValidateErrors()
            if (errors.length > 0) {
                setErrors(errors);
            } else {
                setErrors([])
                await handleSaveInsurance();
            }
        } else {
            setInsuranceModalValidated(true);
        }
    }

    const handleValidateErrors = () => {
        const errors: IdentityError[] = [];
        // Validate Duplicate Insurance
        if (dataSource === dataSourceValue && insuranceModels.some(im => im.dataSource === dataSourceValue && im.insuranceOrgId === user.orgid && im.id !== item.id && im.insuranceTypeRefId === Number(selectedInsuranceTypeRefId))) {
            errors.push({ description: duplicateInsuranceTypeMessage })
        }
        if (endDate && effectiveDate && moment(endDate).isBefore(moment(effectiveDate), 'day')) {
            errors.push({ description: "End date must be greater than or equal to effective date." })
        }
        // Validate non-empty communication
        if (emailType.length === 0 && email.length === 0 && phoneType.length === 0 && phoneNumber.length === 0) {
            errors.push({ description: "Insurance needs at least a phone number or email." })
        }
        if (insuranceAddressTypeRefId.length === 0) {
            errors.push({ description: "Address is required." })
        }
        return errors;
    }

    const handleSaveInsurance = async () => {
        const detail: any = item
        if (detail.id === undefined) {
            detail.personId = personId;
        }
        detail.effectiveDate = effectiveDate && toUTCMidnight(effectiveDate);
        detail.endDate = endDate && toUTCMidnight(endDate);
        detail.insuranceTypeRefId = selectedInsuranceTypeRefId;
        detail.insuranceName = insuranceName;
        detail.groupNumber = groupNumber;
        detail.policyNumber = policyNumber;
        detail.relToInsuredRefId = relationshipToInsuredRefId;
        detail.rxBin = rxBin;
        detail.relToInsuredPersonId = relationshipToInsuredPersonId;
        detail.dataSource = dataSource;
        detail.payerTypeRefId = selectedPayerTypeRefId || null;
        detail.payerName = payerName;
        detail.policyHolderFirstName = policyHolderFirstName;
        detail.policyHolderLastName = policyHolderLastName;
        detail.policyHolderMiddleName = policyHolderMiddleName;
        detail.policyHolderDOB = policyHolderDOB && toUTCMidnight(policyHolderDOB);
        detail.priorAuthorization = priorAuthorization;
        detail.addressModels = [];
        if (Number(insuranceAddressTypeRefId) > 0){
            detail.addressModels.push({ addrTypeRefId: insuranceAddressTypeRefId, street1, street2, city, state, zip, zip4 });
        }
        detail.communicationModels = [];
        if (Number(phoneType) > 0) {
            detail.communicationModels.push({ commTypeRefId: phoneType, commValue: phoneNumber })
        }
        if (Number(emailType) > 0) {
            detail.communicationModels.push({ commTypeRefId: emailType, commValue: email })
        }
        try {
            setIsLoading(true)
            await personService.saveInsurance(detail)
            showSuccess("Insurance information was saved succesfully.");
            setIsLoading(false);
            setVisible(false);
            await refreshInsurance(personId)
        } catch (e) {
            showError("There was an issue saving the insurance information.");
            setIsLoading(false);
            console.log(e);
        }
    }

    const renderForm = () => (
                <CForm 
                    className="row g-3 mx-0"
                    noValidate
                    validated={insuranceModalValidated}
                    onSubmit={handleSubmit}
                >     
                    <CModalBody className='form-body mb-0 pb-0'>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.type')} *</span>
                                <SelectDropdown feedback={t('patient.insurance.validation.typeRequired')} value={selectedInsuranceTypeRefId} id="insuranceTypeRefId" required onChange={e => setSelectedInsuranceTypeRefId(e.target.value)}>
                                    <option value="" key="insurance-type-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        insuranceTypeReferences.map(insuranceType => <option value={insuranceType.id} key={insuranceType.id}>{insuranceType.value}</option>)
                                    }
                                </SelectDropdown>
                            </CCol>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.dataSource')}</span>
                                <input disabled className="macro-text-area p-2" id='dataSource' value={dataSource === "Altea" ? `Aarista - ${user.orgname}` : dataSource}/>
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.payerType')}</span>
                                <SelectDropdown value={selectedPayerTypeRefId} id="payerType" onChange={e => setPayerTypeRefId(e.target.value)}>
                                    <option value="" key="payer-type-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        payerTypeReferences.map(payerType => <option value={payerType.id} key={payerType.id}>{payerType.value}</option>)
                                    }
                                </SelectDropdown>
                            </CCol>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.payerName')}</span>
                                <input className="macro-text-area p-2" id="playerName" value={payerName} onChange={e => setPayerName(e.target.value)} />
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={12}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.name')} *</span>
                                <SelectDropdown id="insuranceName" value={insuranceNameRefId} required onChange={e => {
                                    const selectedInsurance = carrierReferences.find(el => el.id.toString() === e.target.value)
                                    setInsuranceNameRefId(e.target.value)
                                    setInsuranceName(selectedInsurance?.insuranceName ?? "")
                                    setCity(selectedInsurance?.city ?? "")
                                    setState(stateReferences.find(el => el.value === selectedInsurance?.state)?.id.toString() ?? "")
                                    setZip(selectedInsurance?.zip ?? "")
                                    setStreet1(selectedInsurance?.address1 ?? "")
                                    setPayerName(selectedInsurance?.payorId ?? "")
                                    setPhoneNumber(selectedInsurance?.phoneNumber ?? "")
                                    setPhoneType(InsuranceCommunicationType.CUSTOMER_SERVICE.toString())
                                    setInsuranceAddressTypeRefId(configData.INSURANCE_ADDRESS_TYPE.CLAIMS_PROCESSING.toString())
                                }}>
                                    <option value="" key="insurance-name-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        insuranceNames.map(insuranceName => <option value={insuranceName.id} key={insuranceName.id}>{insuranceName.insuranceName}</option>)
                                    }
                                </SelectDropdown> 
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.group')}</span>
                                <input className="macro-text-area p-2" id="groupNumber" value={groupNumber} onChange={e => setGroupNumber(e.target.value)}/>
                            </CCol>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.policyNumber')} *</span>
                                <input className="macro-text-area p-2" id="policyNumber" required value={policyNumber} onChange={e => setPolicyNumber(e.target.value)} />
                                {
                                    insuranceModalValidated && (policyNumber === "" || policyNumber == null) &&
                                    <CFormFeedback invalid className="message-error">{t('patient.insurance.validation.policyNumber')}</CFormFeedback>
                                }
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6} className="d-flex flex-column">
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.effectiveDate')} *</span>
                                <div className='insurance-date-picker'>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            value={effectiveDate}
                                            onChange={newValue => setEffectiveDate(newValue)}
                                            maxDate={new Date()}
                                            renderInput={(params) => <TextField required {...params} />}
                                        />
                                    </LocalizationProvider>
                                </div>
                                {
                                    insuranceModalValidated && effectiveDate == null &&
                                    <CFormFeedback invalid className="message-error">{t('patient.insurance.validation.effectiveDate')}</CFormFeedback>
                                }
                            </CCol>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.endDate')}</span>
                                <div className='insurance-date-picker'>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            value={endDate}
                                            onChange={newValue => setEndDate(newValue)}
                                            minDate={effectiveDate}
                                            renderInput={(params) => <TextField {...params} />}
                                        />
                                    </LocalizationProvider>
                                </div>
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.priorAuthorization')}</span>
                                <input className="macro-text-area p-2" id="priorAuthorization" value={priorAuthorization} onChange={e => setPriorAuthorization(e.target.value)} maxLength={100} />
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.policyHolderFirstName')}</span>
                                <input id="policyHolderFirstName" className="macro-text-area p-2" value={policyHolderFirstName} onChange={e => setPolicyHolderFirstName(e.target.value)} />
                            </CCol>  
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.policyHolderLastName')}</span>
                                <input id="policyHolderLastName" className="macro-text-area p-2" value={policyHolderLastName} onChange={e => setPolicyHolderLastName(e.target.value)} />
                            </CCol>  
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.policyHolderMiddleName')}</span>
                                <input id="policyHolderMiddleName" className="macro-text-area p-2" value={policyHolderMiddleName} onChange={e => setPolicyHolderMiddleName(e.target.value)} />
                            </CCol> 
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.policyHolderDOB')}</span>
                                <div className='insurance-date-picker'>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            value={policyHolderDOB}
                                            onChange={newValue => setPolicyHolderDOB(newValue)}
                                            maxDate={new Date()}
                                            renderInput={(params) => <TextField {...params} />}
                                        />
                                    </LocalizationProvider>
                                </div>
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.communication.phoneType')}{requiredInsurancePhoneType && " *"}</span>
                                <SelectDropdown onChange={e => setPhoneType(e.target.value)} value={phoneType} id='insurancePhoneType' required={requiredInsurancePhoneType} feedback={t('patient.communication.validation.phoneType')}>
                                    <option value="" key="comm-phone-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        commTypePhones.map(commTypePhone => <option key={commTypePhone.id} value={commTypePhone.id}>{commTypePhone.value}</option>)
                                    }
                                </SelectDropdown>
                            </CCol>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.communication.phoneNumber')}{requiredInsurancePhoneNumber && " *"}</span>
                                <InputMask className="macro-text-area p-2" id="insurancePhone" required={requiredInsurancePhoneNumber} value={phoneNumber} mask="(999) 999-9999" pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$" alwaysShowMask={false} onChange={e => setPhoneNumber(e.target.value)} />
                                {
                                    insuranceModalValidated && requiredInsurancePhoneNumber && phoneNumber === "" &&
                                    <CFormFeedback invalid className="message-error">{t('patient.communication.validation.phoneNumber')}</CFormFeedback>
                                }
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.communication.emailType')}{requiredInsuranceEmailType && " *"}</span>
                                <SelectDropdown onChange={e => setEmailType(e.target.value)} value={emailType} id="insuranceEmailType" required={requiredInsuranceEmailType} feedback={t('patient.communication.validation.emailType')}>
                                    <option value="" key="comm-email-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        commTypeEmails.map(commTypeEmail => <option key={commTypeEmail.id} value={commTypeEmail.id}>{commTypeEmail.value}</option>)
                                    }
                                </SelectDropdown>
                            </CCol>       
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.communication.emailAddress')}{requiredInsuranceEmail && " *"}</span>
                                <input className="macro-text-area p-2" id="insuranceEmail" type="email" required={requiredInsuranceEmail} value={email} onChange={e => setEmail(e.target.value)} />
                                {
                                    insuranceModalValidated && requiredInsuranceEmail && email === "" &&
                                    <CFormFeedback invalid className="message-error">{t('patient.communication.validation.emailAddress')}</CFormFeedback>
                                }
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={12}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.addressType')} *</span>
                                <SelectDropdown id="insuranceAddressType" required feedback={t('patient.address.validation.addressTypeRequired')} value={insuranceAddressTypeRefId} onChange={e => setInsuranceAddressTypeRefId(e.target.value)}>
                                    <option value="" key="addr-type-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        insuranceAddressTypes.map(addressType => <option key={addressType.id} value={addressType.id}>{addressType.value}</option>)
                                    }
                                </SelectDropdown>
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.addressLine1')} *</span>
                                <input className="macro-text-area p-2" id="insuranceAddress1" required value={street1} onChange={e => setStreet1(e.target.value)} />
                                {
                                    insuranceModalValidated && street1 === "" &&
                                    <CFormFeedback invalid className="message-error">{t('patient.address.validation.addressLine1Required')}</CFormFeedback>
                                }
                            </CCol>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.addressLine2')}</span>
                                <input className="macro-text-area p-2" id="insuranceAddress2" value={street2} onChange={e => setStreet2(e.target.value)} />
                            </CCol>
                        </CRow>
                        <CRow className="mb-2">
                            <CCol md={3}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.city')} *</span>
                                <input className="macro-text-area p-2" id="city" required value={city} onChange={e => setCity(e.target.value)} />
                                {
                                    insuranceModalValidated && city === "" &&
                                    <CFormFeedback invalid className="message-error">{t('patient.address.validation.cityRequired')}</CFormFeedback>
                                }
                            </CCol>
                            <CCol md={3}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.state')} *</span>
                                <SelectDropdown id="insuranceState" required feedback={t('patient.address.validation.stateRequired')} value={state} onChange={e => setState(e.target.value)}>
                                    <option value="" key="insurance-state-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        stateReferences.map(stateRef => <option key={stateRef.id} value={stateRef.id}>{stateRef.value}</option>)
                                    }
                                </SelectDropdown>
                            </CCol>
                            <CCol md={3}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.zip')} *</span>
                                <InputMask className="macro-text-area p-2" id="insuranceZipCode" required value={zip} mask="99999" pattern="[0-9]{5}$" alwaysShowMask={false} onChange={e => setZip(e.target.value)} />
                                {
                                    insuranceModalValidated && zip === "" &&
                                    <CFormFeedback invalid className="message-error">{t('patient.address.validation.zipRequired')}</CFormFeedback>
                                }
                            </CCol>
                            <CCol md={3}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.address.zip4')}</span>
                                <InputMask className="macro-text-area p-2" id="insuranceZip4" value={zip4} onChange={e => setZip4(e.target.value)} mask="9999" pattern="[0-9]{4}$"/>
                            </CCol>  
                        </CRow>
                        <CRow>
                            <CCol md={12}>
                                <span style={{ color: "#6B7A99" }}>{t('patient.insurance.policyHolder')} *</span>
                                <SelectDropdown id="policyHolder" required feedback={t('patient.insurance.validation.policyHolder')} value={policyHolderId} onChange={e => updatePolicyHolderId(e.target.value)}>
                                    <option value="" key="insurance-policy-holder-id">{t('global.multiselect.placeholder')}</option>
                                    {
                                        policyHolders.map(policyHolder => <option key={policyHolder.value} value={policyHolder.value}>{policyHolder.label}</option>)
                                    }
                                </SelectDropdown>
                                {
                                    insuranceModalValidated && !policyHolderValid &&
                                    <CFormFeedback invalid className="message-error">{t('patient.insurance.validation.policyHolderNotExist')}</CFormFeedback>
                                }
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={12}>
                                <AlertContainer
                                    alertType="error"
                                    errors={errors}
                                />
                            </CCol>
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <TertiaryButton className="me-2" type="button" onClick={() => setVisible(false)}>{t('global.buttons.text.close')}</TertiaryButton>
                        <PrimaryLoadingButton loading={isLoading} disabled={isLoading} className="ms-2" type="submit">{t('global.buttons.text.update')}</PrimaryLoadingButton>
                    </ModalFooter> 
                </CForm>
    )

    if (!modalMode) {
        return renderForm();
    }

    return (
        <>
            <CModal alignment='center' size="lg" backdrop="static" visible={visible} onClose={() => setVisible(false)}>
                <ModalHeader titleCode={isEdit ? 'patient.insurance.editinsurance' : 'patient.insurance.newinsurance'} />
                {renderForm()}
            </CModal>
        </>
    )

}