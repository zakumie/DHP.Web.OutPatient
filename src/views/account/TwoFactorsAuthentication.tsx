import { CCard, CCardBody, CFormSwitch, CFormCheck } from "@coreui/react-pro";
import { t } from "i18next";
import { useSelector } from "react-redux";
import { normalizePhone } from "../../helpers/GlobalHelper";
import { userSelector } from "selectors/rootSelectors";
import { useService } from "contexts/ServicesContext";
import UserService from "services/UserService";
import store from "store";
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";
import { useEffect, useState } from "react";
import PhoneAndroidOutlinedIcon from '@mui/icons-material/PhoneAndroidOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

export default function TwoFactorsAuthentication() {

    const user = useSelector(userSelector)
    const alert = useAlert()
    const [signInMethod, setSignInMethod] = useState(0)
    const userService = useService(UserService)

    useEffect(() => {
        const signInMethod = user.defaultTwoFactorAuthenticationMethod
        if (signInMethod !== null && signInMethod !== undefined) {
            setSignInMethod(signInMethod)
        }
    }, [user.defaultTwoFactorAuthenticationMethod])

    const onChangeDefault2FAMethod = async (methodValue: string) => {
        const result = await userService.UpdateCurrentUser({
            defaultTwoFactorAuthenticationMethod: Number(methodValue)
        })
        if (result.succeeded) {
            alert(Severity.Success, "Default Two-Factor Authentication Method successfully updated.")
            await userService.getUser(store)
        } else {
            alert(Severity.Error, result.errors[0].description)
        }
    }

    return (
        <CCard style={{ padding: "12px" }}>
            <div className="d-flex" style={{ justifyContent: "space-between" }}>
                <div style={{ fontSize: "14px", fontWeight: "bold" }}>{t('profile.tabs.twofactorsauthentication')}</div>
                <CFormSwitch checked disabled label={t('profile.labels.2fenablelabel')} />
            </div>
            <CCardBody>
                <div style={{ borderRadius: "4px", border: "1px solid #E1E6EF" }}>
                    <div style={{ backgroundColor: "#F1F3F9", borderTopLeftRadius: "4px", borderTopRightRadius: "4px", padding: "12px 8px" }}>
                        <b>Sign in methods</b>
                    </div>
                    <div style={{ padding: "10px 8px", borderBottom: "1px solid #E6EAF2" }} className="d-flex align-items-center">
                        <CFormCheck onChange={e => onChangeDefault2FAMethod(e.target.value)} checked={signInMethod === 1} value={1} type="radio" style={{ marginTop: 0, marginRight: "8px" }}/> <PhoneAndroidOutlinedIcon style={{ marginRight: "4px"}}/> {t('profile.labels.2ftextcodeto')} {normalizePhone(user?.phonenumber)}
                    </div>
                    <div style={{ padding: "10px 8px", borderBottom: "1px solid #E6EAF2" }} className="d-flex align-items-center">
                        <CFormCheck onChange={e => onChangeDefault2FAMethod(e.target.value)} checked={signInMethod === 2} value={2} type="radio" style={{ marginTop: 0, marginRight: "8px" }}/> <EmailOutlinedIcon style={{ marginRight: "4px"}}/> {t('profile.labels.2femailcodeto')} {user?.email}
                    </div>
                    <div style={{ padding: "10px 8px" }} className="d-flex align-items-center">
                        <CFormCheck onChange={e => onChangeDefault2FAMethod(e.target.value)} checked={signInMethod === 0} value={0} type="radio" style={{ marginTop: 0, marginRight: "8px" }}/> <LockOutlinedIcon style={{ marginRight: "4px"}} /> {t('profile.labels.2fdecideeverytime')}
                    </div>
                </div>
            </CCardBody>
        </CCard>
    )
}