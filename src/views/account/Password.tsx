import { CCard, CCardBody, CForm, CCol, CFormLabel, CRow, CTooltip } from "@coreui/react-pro";
import { t } from "i18next";
import { FormEvent } from "react";
import PasswordStrengthBar from "react-password-strength-bar";
import ErrorAlertsContainer from "../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import { IdentityError } from "../../helpers/ErrorsHelper";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { useMultiState } from "../../hooks/useMultiState";
import { IdentityResult } from "../../services/AdministrationService";
import UserService, { ChangePasswordRequest } from "../../services/UserService";
import store from "../../store";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { useService } from "contexts/ServicesContext";

interface PasswordProps {
    isForForcePasswordChange?: boolean
}

export default function Password({isForForcePasswordChange}: PasswordProps) {

    const initialState = {
        currentPassword: "",
        newPassword: "",
        repeatPassword: "",
        validated: false,
        errors: [] as IdentityError[],
        isLoading: false,
        smsConsent: false
    }
    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState)
    const userService = useService(UserService)
    const globalInfo = useGlobalContext()

    const clearFields = () => {
        handleMultipleChange({
            newPassword: "",
            repeatPassword: "",
            currentPassword: ""
        })
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity()) {
            const changePasswordRequest: ChangePasswordRequest = {
                currentpassword: componentState.currentPassword,
                newpassword: componentState.newPassword,
                confirmpassword: componentState.repeatPassword,
                smsconsent: componentState.smsConsent
            }
            const identityResult: IdentityResult = await userService.ChangePassword(changePasswordRequest);
            if (identityResult.succeeded) {
                handleIndividualChange([], "errors")
                clearFields();
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('profile.notifications.confirmchangepassword'))
                if (isForForcePasswordChange) {
                    await userService.getUser(store);
                }
                handleIndividualChange(false, "isLoading")
            } else {
                if (identityResult.errors) {
                    handleMultipleChange({
                        errors: identityResult.errors,
                        validated: false,
                        isLoading: false
                    })
                }
                return false;
            }
        }
    }

    return (
        <CCard style={{ padding: "12px" }}>
            <div style={{ fontSize: "14px", fontWeight: "bold" }}>{isForForcePasswordChange ? t('profile.passwordchangerequired') : t('profile.tabs.password')}</div>
            <CCardBody>
                {
                    (isForForcePasswordChange) 
                    ? <p>{t('profile.passwordchangetext')}</p>
                    : null
                }
                <CForm validated={componentState.validated} onSubmit={handleSubmit}>
                    <CRow>
                        <CCol xxl={isForForcePasswordChange? 12 : 6}>
                            <div style={{ color: "#6B7A99" }}>{t('profile.oldpassword')}</div>
                            <input className="macro-text-area" value={componentState.currentPassword} minLength={6} id="inputOldPassword" type="password" required onChange={event => handleIndividualChange(event.target.value, "currentPassword")}/>
                            <div style={{ color: "#6B7A99", marginTop: "9px" }}>{t('profile.newpassword')}</div>
                            <input className="macro-text-area" value={componentState.newPassword} minLength={6} id="inputNewPassword" type="password" required onChange={event => handleIndividualChange(event.target.value, "newPassword")}/>
                            <CRow className={componentState.newPassword.length > 0 ? "mb-3" : "hidden"}>
                                <CFormLabel className="col-sm-4 col-form-label"></CFormLabel>
                                <CCol sm={12}>
                                    <PasswordStrengthBar password={componentState.newPassword} />
                                </CCol>
                            </CRow>
                            <div style={{ color: "#6B7A99", marginTop: "9px" }}>{t('profile.confirmnewpassword')}</div>
                            <input className="macro-text-area" value={componentState.repeatPassword} minLength={6} id="inputRepeatPassword" type="password" required onChange={event => handleIndividualChange(event.target.value, "repeatPassword")}/>
                            <ErrorAlertsContainer errors={componentState.errors} />
                            {isForForcePasswordChange && (
                                <div className="d-flex align-items-start mt-2">
                                    <input
                                        type="checkbox"
                                        id="smsConsentPassword"
                                        style={{ marginTop: "3px" }}
                                        checked={componentState.smsConsent}
                                        onChange={(e) => handleIndividualChange(e.target.checked, "smsConsent")}
                                    />
                                    <label style={{ color: "#6B7A99", fontSize: "10px", marginLeft: "6px" }}>
                                        I agree to receive SMS from Aarista for verification, alerts, and notifications.{' '}
                                        <CTooltip
                                            content="By checking this box, you consent to receive SMS messages from Aarista, including login verification codes, password resets, telehealth session invitations, and on-call alerts. Message frequency varies. Message and data rates may apply. Reply HELP for help. Reply STOP to opt out at any time."
                                            placement="bottom"
                                        >
                                            <span style={{ color: "#3399ff", textDecoration: "underline", cursor: "pointer" }}>Details</span>
                                        </CTooltip>
                                    </label>
                                </div>
                            )}
                            <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
                                {
                                    isForForcePasswordChange ? null : 
                                    <TertiaryButton
                                        onClick={clearFields}
                                        className="float-end"
                                    >
                                        {t('global.buttons.text.close')}
                                    </TertiaryButton>
                                }
                                <PrimaryLoadingButton
                                    className="float-end ms-2" 
                                    type="submit"
                                    disabled={componentState.isLoading}
                                    loading={componentState.isLoading}
                                >
                                    {isForForcePasswordChange? t('login.signonbtn') : t('global.buttons.text.update')}
                                </PrimaryLoadingButton>
                            </div>
                        </CCol>
                    </CRow>
                </CForm>
            </CCardBody>
        </CCard>
    )
}