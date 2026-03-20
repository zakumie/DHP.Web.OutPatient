import { CCard, CCardBody, CForm, CRow, CCol, CButton, CLoadingButton, CFormSwitch } from "@coreui/react-pro";
import { t } from "i18next";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ErrorAlertsContainer from "../../components/containers/ErrorAlertsContainer";
import PhoneNumberControl from "../../components/form/PhoneNumberControl";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import { IdentityError } from "../../helpers/ErrorsHelper";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { InputUserRequest, IdentityResult, KeyValuePair } from "../../services/AdministrationService";
import UserService from "../../services/UserService";
import store from "../../store";
import PictureItem from "components/items/PictureItem";
import { normalizePhone, UserPreferenceItem } from "helpers/GlobalHelper";
import { userSelector } from "selectors/rootSelectors";
import { SecondaryButton } from "components/buttons/SecondaryButton";
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneEnabledOutlinedIcon from '@mui/icons-material/PhoneEnabledOutlined';
import { setSideBarReducred, storeUser } from "actions/authActions";
import { ProfileItem } from "components/header/AppHeaderDropdown";
import configData from "config.json"
import { useService } from "contexts/ServicesContext";

export default function General() {

    const globalInfo = useGlobalContext()
    const user = useSelector(userSelector)
    const initalState = {
        firstname: user.firstname ?? "",
        lastname: user.lastname ?? "",
        phonenumber: user.phonenumber ?? "",
        email: user.email,
    }
    const [state, setState] = useState<InputUserRequest>(initalState)
    const [claims, setClaims] = useState(user.claims);
    const [errors, setErrors] = useState<IdentityError[]>([]);
    const [isLoading, setLoading] = useState(false);
    const submitButton = useRef(null);
    const userService = useService(UserService);

    const inputOpenFileRef = useRef<HTMLInputElement | null>(null)

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        setLoading(true);
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()

        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current && state.email) {
            const identityResult: IdentityResult = await userService.UpdateDetails(state);
            setErrors(identityResult.errors??[]);
            if (identityResult.succeeded) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('profile.notifications.confirmupdate'))
                await userService.getUser(store);
            }
        }
        setLoading(false);
    }

    const handleOnChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target; 
        setState({ ...state, [name]: value });
        setErrors([]); 
    }

    const handleCancel = () => {
        setState(initalState);
        setErrors([]);
    }

    const showOpenFileDlg = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        e.preventDefault();
        e.stopPropagation();
        inputOpenFileRef.current?.click();
    }

    const onImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const formData = new FormData();
            formData.append("file", event.target.files[0]);
            const succeeded = await userService.UploadPhoto(formData);
            if (succeeded) {
                await userService.getUser(store);
            }
        }
    };

    const deleteImage = async (_: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
        const succeeded = await userService.DeletePhoto();
        if (succeeded) {
            await userService.getUser(store);
        }
    }

    async function getOnChange(checked: boolean, item: UserPreferenceItem) {
        if (await userService.SetUserClaim({ key: item.ID, value: checked.toString() }))
        {
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('profile.notifications.confirmsettingchange'))
            switch (item.ID) {
                case "spa_mode_enabled":
                    sessionStorage.setItem("__psv","1");
                    if (!checked) {
                        window.location.replace("/account/Profile");
                    } else {
                        await userService.getUser(store);
                        globalInfo?.addTab(ProfileItem);
                    }
                    return;
                case "minimize_sidebar_by_default":
                    store.dispatch(setSideBarReducred(checked));                    
                    break;
                case "disable_automatic_feedback_screen_capture":
                    sessionStorage.setItem("__psv","1");
                    break;
                default:
                    break;
            }    
            let updatedClaims = await userService.GetUserClaims();
            user.claims = updatedClaims;
            setClaims(updatedClaims);
            store.dispatch(storeUser(user));       
        };        
    }

    return (
        <CCard style={{ padding: "12px" }}>
            <CCardBody>
                <CForm onSubmit={handleSubmit}>
                    <CRow>
                        <CCol xs={4} className="d-flex flex-column align-items-center" style={{ gap: "18px" }}>
                        <PictureItem size="normal" />
                        <div className="d-flex" style={{ gap: "8px" }}>
                            <SecondaryButton onClick={showOpenFileDlg}>
                            Upload Picture
                            </SecondaryButton>
                            <SecondaryButton onClick={deleteImage}>
                            Delete
                            </SecondaryButton>
                        </div>
                        <input
                            type="file"
                            ref={inputOpenFileRef}
                            style={{ display: 'none' }}
                            onChange={onImageChange}
                        />
                        </CCol>
                        <CCol xs={8} className="d-flex flex-column justify-content-center" style={{ gap: "8px" }}>
                        <b style={{ fontSize: "16px" }}>{user.firstname} {user.lastname}</b>
                        <div className="d-flex align-items-center" style={{ gap: "4px", fontSize: "14px" }}><MailOutlineIcon sx={{ width: "12px", height: "12px" }}/>{user.email}</div>
                        <div className="d-flex align-items-center" style={{ gap: "4px", fontSize: "14px" }}><PhoneEnabledOutlinedIcon sx={{ width: "12px", height: "12px" }}/> {normalizePhone(user.phonenumber)}</div>
                        </CCol>
                    </CRow>
                    <div style={{ fontSize: "14px", fontWeight: "bold", marginTop: "24px", marginBottom: "12px" }}>{t('profile.tabs.general')}</div>
                    <CRow>
                        <CCol md={12}>
                            <div style={{ color: "#6B7A99" }}>{t('usermanager.labels.email')}</div>
                            <input name="email" className="macro-text-area" minLength={6} id="inputEmail" type="email" required onChange={handleOnChange} value={state.email}/>
                            <div style={{ color: "#6B7A99", marginTop: "9px" }}>{t('usermanager.labels.firstname')}</div>
                            <input name="firstname" className="macro-text-area" minLength={6} id="inputFirstname" required onChange={handleOnChange} value={state.firstname}/>
                            <div style={{ color: "#6B7A99", marginTop: "9px" }}>{t('usermanager.labels.lastname')}</div>
                            <input name="lastname" style={{ marginBottom: "9px" }} className="macro-text-area" minLength={6} id="inputLastname" required onChange={handleOnChange} value={state.lastname}/>
                            <PhoneNumberControl floating={false} inputClassName="macro-text-area" id="inputPhone" name={"phonenumber"} label={t('usermanager.labels.phonenumber')} required onChange={handleOnChange} value={state.phonenumber}/>
                            <ErrorAlertsContainer errors={errors} />  
                            <div style={{ marginTop: "24px" }}>
                                <CLoadingButton 
                                    ref={submitButton} 
                                    type="submit" 
                                    className="float-end ms-1 primary-button"
                                    disabled={isLoading}
                                    loading={isLoading}
                                >
                                    {t('global.buttons.text.update')}
                                </CLoadingButton>          
                                <CButton onClick={handleCancel} color="secondary" className="float-end me-1 app-cancel-btn">{t('global.buttons.text.close')}</CButton>
                            </div>
                        </CCol>
                    </CRow>
                    <hr/>
                    <div style={{ fontSize: "14px", fontWeight: "bold", marginTop: "12px", marginBottom: "12px" }}>{t('profile.tabs.preferences')}</div>
                    <CRow>
                        <CCol md={12}>
                            {
                                configData.USER_PREFERENCES.map((item: UserPreferenceItem, index: number) => {
                                    switch (item.TYPE) {
                                        case "Switch":
                                            const targetClaim = claims.find((claim: KeyValuePair) => claim.key === item.ID)
                                            return (
                                                <CFormSwitch 
                                                    onChange={(event) => getOnChange(event.currentTarget.checked, item)} 
                                                    key={index} 
                                                    checked={targetClaim ? targetClaim.value === "true" : item.DEFAULT_VALUE === "true"}
                                                    className="mb-3 mt-3"
                                                    label={t('profile.preferences.' + item.ID)} 
                                                />
                                            ) 
                                    }
                                    return null;
                                })
                            }
                        </CCol>
                    </CRow>
                </CForm>
            </CCardBody>
        </CCard>
  )
}