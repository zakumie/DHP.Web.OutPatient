import { CCol, CModal, CRow, CTooltip } from "@coreui/react-pro";
import { ModalHeader } from "components/modals/ModalHeader";
import { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "react-qr-code";
import "scss/qrcode.scss"
import { useService } from "contexts/ServicesContext";
import { getExpirationDateMobileToken, ValidateAndParsePhone, ValidateEmail } from "helpers/GlobalHelper";
import { ModalFooter } from "components/modals/ModalFooter";
import { t } from "i18next";
import { AppTabs, NewTabs } from "components/tabs/AppTabs";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import SystemSecurityUpdateIcon from '@mui/icons-material/SystemSecurityUpdate';
import { PrimaryButton, PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import InputMask from "react-input-mask"
import { ContactModal } from "views/patient/modal/ContactModal";
import PersonService from "services/PersonService";
import { dataSourceValue } from "constants/globalConstants";
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";
import { useSelector } from "react-redux";
import { userSelector } from "selectors/rootSelectors";
import { CommunicationTypeRefId } from "constants/enums";
import { EligibleAuthorizationCodeRecipient, PatientMobileService, SendAuthorizationCodeRequest } from "services/PatientMobileService";

interface PatientMobileSignUpModalProps {
    patientId: string;
    patientDataSource: any;
    facilityId: string;
}

const AppStore = () => (
    <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="24" height="24" viewBox="0 0 24 24" fill="#6B7A99">
        <path d="M 16.125 1 C 14.972 1.067 13.648328 1.7093438 12.861328 2.5273438 C 12.150328 3.2713438 11.589359 4.3763125 11.818359 5.4453125 C 13.071359 5.4783125 14.329031 4.8193281 15.082031 3.9863281 C 15.785031 3.2073281 16.318 2.12 16.125 1 z M 16.193359 5.4433594 C 14.384359 5.4433594 13.628 6.5546875 12.375 6.5546875 C 11.086 6.5546875 9.9076562 5.5136719 8.3476562 5.5136719 C 6.2256562 5.5146719 3 7.4803281 3 12.111328 C 3 16.324328 6.8176563 21 8.9726562 21 C 10.281656 21.013 10.599 20.176969 12.375 20.167969 C 14.153 20.154969 14.536656 21.011 15.847656 21 C 17.323656 20.989 18.476359 19.367031 19.318359 18.082031 C 19.922359 17.162031 20.170672 16.692344 20.638672 15.652344 C 17.165672 14.772344 16.474672 9.1716719 20.638672 8.0136719 C 19.852672 6.6726719 17.558359 5.4433594 16.193359 5.4433594 z"></path>
    </svg>
)

const GooglePlay = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="24" viewBox="0 0 20 24" fill="#6B7A99">
        <path d="M1.62305 0.210938L12 10.5859L14.6777 7.9082C11.0187 5.6882 6.11806 2.71009 3.91406 1.37109L2.4375 0.476562C2.1765 0.317563 1.89705 0.231937 1.62305 0.210938ZM0.0390625 1.45312C0.0180625 1.56712 0 1.68169 0 1.80469V22.3086C0 22.3946 0.0172969 22.4746 0.0292969 22.5566L10.5859 12L0.0390625 1.45312ZM16.4375 8.97656L13.4141 12L16.3848 14.9707C17.9588 14.0167 19.0489 13.3542 19.1699 13.2812C19.7049 12.9543 20.007 12.4609 19.998 11.9219C19.99 11.3929 19.6878 10.9199 19.1738 10.6289C19.0588 10.5629 17.9835 9.91356 16.4375 8.97656ZM12 13.4141L1.6543 23.7598C1.8553 23.7248 2.05605 23.6648 2.24805 23.5488C2.51405 23.3868 9.7 19.0271 14.625 16.0391L12 13.4141Z" fill="#6B7A99"/>
    </svg>
)

export const PatientMobileSignUpModal = ({ patientId, facilityId, patientDataSource }: PatientMobileSignUpModalProps) => {

    const [hasQRCodePermission, canEditPatient] = useCheckUserPermissions(["MOBILE_QR_CODE", "EDIT_PATIENT"])
    const [isExpanded, setIsExpanded] = useState(false)

    const [qrCodeToken, setQRCodeToken] = useState("")
    const [qrCodeError, setQRCodeError] = useState("")

    const [isCodeEnlarged, setIsCodeEnlarged] = useState(false)
    const [activeTab, setActiveTab] = useState(1)

    const [eligibleAuthorizedCodeRecipients, setEligibleAuthorizedCodeRecipients] = useState<EligibleAuthorizationCodeRecipient[]>([])

    const [selectedRecipientId, setSelectedRecipientId] = useState("")
    const selectedRecipient = useMemo(() => {
        return eligibleAuthorizedCodeRecipients.find(recipient => recipient.recipientId === selectedRecipientId)
    }, [selectedRecipientId, eligibleAuthorizedCodeRecipients])
    const [selectedCommunicationTypeId, setSelectedCommunicationTypeId] = useState("")
    const selectedCommunicationMethod = useMemo(() => {
        return selectedRecipient?.communicationModels.find(model => model.communicationTypeRefId === Number(selectedCommunicationTypeId))
    }, [selectedRecipient, selectedCommunicationTypeId])
    const [selectedCommunicationValue, setSelectedCommunicationValue] = useState("")

    const personService = useService(PersonService)
    const patientMobileService = useService(PatientMobileService)
    const user = useSelector(userSelector)
    const alert = useAlert()
    const canAddContact = useMemo(() => (patientDataSource === dataSourceValue) && canEditPatient, [patientDataSource, canEditPatient])
    const [isLoading, setIsLoading] = useState(false)

    // Contact Modal
    const [contactModalVisible, setContactModalVisible] = useState(false)

    const tabs = useMemo(() => {
        const tabLabels = [
            <div><GooglePlay/> Google Play</div>,
            <div><AppStore/> App Store</div>,
            <div>Authorization Code</div>,
            <div>QR Code</div>
        ]
        const changeActiveTab = (index: number) => {
          setActiveTab(index);
        }
        return NewTabs(tabLabels, changeActiveTab);
    }, [])

    useEffect(() => {
        const fetchQRCode = async () => {
            const qrCodeToken = await patientMobileService.GetShouldShowQRCode(patientId, patientId === selectedRecipientId ? null : selectedRecipientId);
            if (qrCodeToken.succeeded) {
                setQRCodeToken(qrCodeToken.entityid!)
                setQRCodeError("")
            } else {
                setQRCodeToken("")
                setQRCodeError(qrCodeToken.errors[0].description)
            }
        }
        if (activeTab === 4 && patientId.length > 0 && selectedRecipientId.length > 0) {
            fetchQRCode()
        }
    }, [patientId, selectedRecipientId, activeTab])

    useEffect(() => {
        const backdrop = document.querySelector('.modal-backdrop');
        if (!backdrop) return;
        backdrop.classList[isExpanded ? "add" : "remove"]('qrcode')
    }, [isExpanded]);

    const fetchEligibleRecipients = useCallback(async (id: string) => {
        const recipients = await patientMobileService.GetEligibleCodeRecipients(id)
        setEligibleAuthorizedCodeRecipients(recipients);
    }, [patientMobileService])

    useEffect(() => {
        if (isExpanded) {
            fetchEligibleRecipients(patientId)
        }
    }, [isExpanded, fetchEligibleRecipients, patientId])

    useEffect(() => {
        if (selectedRecipientId === "") {
            setSelectedCommunicationTypeId("")
        }
    }, [selectedRecipientId])

    useEffect(() => {
        if (selectedRecipient && selectedCommunicationMethod) {
            setSelectedCommunicationValue(selectedCommunicationMethod.communicationValue)
        } else {
            setSelectedCommunicationValue("")
        }
    }, [selectedRecipient, selectedCommunicationMethod])

    const onSendAuthorizationCodeSubmit = async () => {
        if (selectedCommunicationMethod) {
            const isValidCommunicationValue = validateCommunicationValue()
            if (!isValidCommunicationValue) {
                alert(Severity.Error, "The communication value is not valid.")
                return;
            }
            const request: SendAuthorizationCodeRequest = {
                communicationType: selectedCommunicationMethod.communicationType,
                communicationTypeRefId: Number(selectedCommunicationMethod.communicationTypeRefId),
                communicationValue: selectedCommunicationValue,
                isPatient: selectedRecipientId === patientId,
                contactPersonId: selectedRecipientId === patientId ? null : selectedRecipientId,
                facilityId,
                patientId
            }
            setIsLoading(true)
            const result = await patientMobileService.PostSendAuthorizedCode(request);
            setIsLoading(false)
            if (result) {
                alert(Severity.Success, `Code sent successfully. Please check your ${selectedCommunicationMethod.communicationType}`)
                setSelectedRecipientId("")
                setIsExpanded(false)
            } else {
                alert(Severity.Error, "There was an error sending the code.")
            }
        }
    }

    const validateCommunicationValue = () => {
        if (selectedCommunicationMethod) {
            if (selectedCommunicationMethod.communicationTypeRefId === CommunicationTypeRefId.MobilePhone) {
                return ValidateAndParsePhone(selectedCommunicationValue).isValid;
            } else if (selectedCommunicationMethod.communicationTypeRefId === CommunicationTypeRefId.Email) {
                return ValidateEmail(selectedCommunicationValue)
            } else {
                return false;
            }
        }
    }

    return isExpanded ? (
        <CModal className="qrcode" visible={isExpanded} onClose={() => setIsExpanded(false)} size="xl" alignment="center" backdrop="static">
            <ModalHeader titleCode={t('mobile.qrcode.patientMobileAppSignUp')}/>    
            <div className="d-flex flex-column align-items-center justify-content-center p-4">
                <CRow className="w-100">
                    <CCol xs={6} className="text-center" style={{ fontSize: "14px", color: activeTab < 3 ? "#0070E4" : "#6B7A99", fontWeight: activeTab < 3 ? "bold" : "inherit" }}>
                        <span>Step 1: Download App</span>
                    </CCol>
                    <CCol xs={6} className="text-center" style={{ fontSize: "14px", color: activeTab >= 3 ? "#0070E4" : "#6B7A99", fontWeight: activeTab >= 3 ? "bold" : "inherit" }}>
                        <span>Step 2: Sign Up</span>
                    </CCol>
                </CRow>
                <AppTabs tabs={tabs} activeValue={activeTab} tabsClassName="qrcode-modal-tabs" centered variant="fullWidth"/>
                {
                    activeTab === 1 &&
                    <QRCode
                        value='https://play.google.com/store/apps/details?id=com.aarista.patient'
                        size={isCodeEnlarged ? 700 : 350}
                        className="mt-4" 
                    />
                }
                {
                    activeTab === 2 &&
                    <QRCode
                        value='https://apps.apple.com/us/app/aarista-patient/id6748466888'
                        size={isCodeEnlarged ? 700 : 350}
                        className="mt-4" 
                    />
                }
                {
                    activeTab === 3 &&
                    <CRow className="mt-3 w-100">
                        <CCol xs={3}>
                            <div className="d-flex justify-content-between">
                                <span>Contact Person</span>
                                {canAddContact && <span className="active-link" onClick={_ => setContactModalVisible(true)}>Add New Contact</span>}
                            </div>
                            <SelectDropdown className="mt-1" value={selectedRecipientId} onChange={e => setSelectedRecipientId(e.target.value)}>
                                <option value="">Select...</option>
                                {
                                    eligibleAuthorizedCodeRecipients.map(recipient => (
                                        <option value={recipient.recipientId}>{recipient.name} ({recipient.relationship})</option>
                                    ))
                                }
                            </SelectDropdown>
                        </CCol>
                        {
                            selectedRecipient &&
                            <CCol xs={3}>
                                <span>Contact Method</span>
                                <SelectDropdown className="mt-1" value={selectedCommunicationTypeId} onChange={e => setSelectedCommunicationTypeId(e.target.value)}>
                                    <option value="">Select...</option>
                                    {
                                        selectedRecipient.communicationModels.map(model => (
                                            <option value={model.communicationTypeRefId}>{model.communicationType}</option>
                                        ))
                                    }
                                </SelectDropdown>
                            </CCol>
                        }
                        {
                            selectedRecipient && selectedCommunicationMethod &&
                            <>
                                <CCol xs={3}>
                                    <span>{selectedCommunicationMethod.communicationType}</span>
                                    {
                                        selectedCommunicationMethod.communicationTypeRefId === CommunicationTypeRefId.MobilePhone ?
                                        <InputMask className="macro-text-area mt-1" id="phoneNumber" placeholder={t('global.labels.mobilephonenumber')} mask="+1(999)999-9999" pattern="[+]1[(][0-9]{3}[)][0-9]{3}-[0-9]{4}$" alwaysShowMask={false} required onChange={e => setSelectedCommunicationValue(e.target.value)} value={selectedCommunicationValue} /> :
                                        <input className="macro-text-area mt-1" value={selectedCommunicationValue} onChange={e => setSelectedCommunicationValue(e.target.value)}/>
                                    }
                                </CCol>
                                <CCol xs={3} className="d-flex align-items-center">
                                    <PrimaryLoadingButton onClick={onSendAuthorizationCodeSubmit} loading={isLoading} disabled={isLoading || (selectedCommunicationValue.length === 0)}>Send Verification Code</PrimaryLoadingButton>
                                </CCol>
                            </>
                        }

                    </CRow>
                }
                {
                    activeTab === 4 &&
                    <CRow className="mt-3 w-100">
                        <CCol xs={3}>
                            <div className="d-flex justify-content-between">
                                <span>Contact Person</span>
                                {canAddContact && <span className="active-link" onClick={_ => setContactModalVisible(true)}>Add New Contact</span>}
                            </div>
                            <SelectDropdown className="mt-1" value={selectedRecipientId} onChange={e => setSelectedRecipientId(e.target.value)}>
                                <option value="">Select...</option>
                                {
                                    eligibleAuthorizedCodeRecipients.map(recipient => (
                                        <option value={recipient.recipientId}>{recipient.name} ({recipient.relationship})</option>
                                    ))
                                }
                            </SelectDropdown>
                            <ContactModal 
                                visible={contactModalVisible}
                                setVisible={setContactModalVisible}
                                isEdit={false}
                                personId={patientId}
                                fetchContacts={fetchEligibleRecipients}
                                initialState={{
                                    dataSource: dataSourceValue,
                                    contactPersonModel: {
                                        addressModels: [{}],
                                        communicationModels: [{}, {}]
                                    }
                                }}
                            />
                        </CCol>
                        <CCol xs={9} className="d-flex justify-content-center">
                        {
                            selectedRecipient && qrCodeToken.length > 0 && qrCodeError.length === 0 &&
                            <QRCode
                                value={JSON.stringify({
                                    patientId,
                                    facilityId,
                                    isPatient: selectedRecipientId === patientId,
                                    providerId: user.userid,
                                    contactPersonId: selectedRecipientId === patientId ? null : selectedRecipientId,
                                    expiryDate: getExpirationDateMobileToken(qrCodeToken),
                                    token: qrCodeToken
                                })}
                                size={isCodeEnlarged ? 700 : 350}
                                className="mt-4"
                            />
                        }
                        </CCol>
                    </CRow>
                }
                <ContactModal 
                    visible={contactModalVisible}
                    setVisible={setContactModalVisible}
                    isEdit={false}
                    personId={patientId}
                    fetchContacts={personService.getContactByPerson}
                    initialState={{
                        dataSource: dataSourceValue,
                        contactPersonModel: {
                            addressModels: [{}],
                            communicationModels: [{}, {}]
                        }
                    }}
                />
            </div>
            <ModalFooter>
                <PrimaryButton 
                    className="fw-bold"
                    onClick={() => setIsCodeEnlarged(enlarged => !enlarged)}
                >
                    {isCodeEnlarged ? t("global.buttons.text.collapse") : t("global.buttons.text.expand")}
                </PrimaryButton>
            </ModalFooter>
        </CModal>
    ) : (
        hasQRCodePermission ? 
        <div style={{ cursor: "pointer" }} className="ms-2" onClick={() => setIsExpanded(true)}>
            <SystemSecurityUpdateIcon style={{ color: "#6B7A99" }} sx={{ width: "12px", height: "12px" }}/>
        </div> :
        <CTooltip content={t("mobile.qrcode.noQRCodePermission")}>
            <div style={{ cursor: "inherit" }} className="ms-2">
                <SystemSecurityUpdateIcon style={{ color: "#A6B1C8" }} sx={{ width: "12px", height: "12px" }}/>
            </div>
        </CTooltip>
    )
    
}