import { CCard, CCardHeader, CCardBody, CAccordion, CSpinner, CAccordionItem, CAccordionBody, CAccordionHeader, CRow, CCol } from "@coreui/react-pro";
import { t } from "i18next";
import { useEffect } from "react";
import UserService, { UserSession } from "../../services/UserService";
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import DesktopWindowsIcon from '@mui/icons-material/DesktopWindows';
import DevicesIcon from '@mui/icons-material/Devices';
import TabletMacIcon from '@mui/icons-material/TabletMac';
import { KeyValuePair } from "../../services/AdministrationService";
import { useSelector } from "react-redux";
import { RootState } from "../../reducers";
import DoneIcon from '@mui/icons-material/Done';
import configData from '../../config.json'
import moment from "moment";
import { useMultiState } from "../../hooks/useMultiState";

const userService = new UserService();

function RecentActivity() {
    const user = useSelector((state: RootState) => state.auth.user);
    const initialState = {
        isLoading: false,
        sessions: [] as UserSession[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;

    const showMore = () => {
        const accordionItem = document.querySelectorAll('.session-item');
        accordionItem.forEach((item, i, parent) => { 
            item.classList.remove('hidden'); 
            console.log(parent, i)
            if (parent.length === i + 1) {
                item.classList.add("last-session-item")
            }
        });
        const showMoreItem = document.getElementsByClassName('show-more-item');
        showMoreItem[0].classList.add('hidden');
    };

    useEffect(() => {
        const fetchSessions = async () => {
            handleIndividualChange(true, "isLoading")
            const sessions = await userService.GetUserSessions();
            handleMultipleChange({
                sessions: sessions,
                isLoading: false
            })
        };
        fetchSessions();
    }, []);
    
    return (
        <CCard style={{ padding: "12px" }}>
            {/* <div style={{ fontSize: "14px", fontWeight: "bold" }}>{t('profile.tabs.recentactivity')}</div> */}
            <CCardBody>
                {
                    (componentState.isLoading) ? <div className="window-spinner"><CSpinner color="primary" variant="grow" /></div> :
                    <div style={{ borderRadius: "4px", border: "1px solid #E1E6EF" }}>
                        <div style={{ backgroundColor: "#F1F3F9", borderTopLeftRadius: "4px", borderTopRightRadius: "4px", padding: "12px 8px" }}>
                            <b>{t('profile.tabs.recentactivity')}</b>
                        </div>
                        <CAccordion>
                            {
                                componentState.sessions.map((userSession, index: number) => (
                                    <CAccordionItem key={userSession.id} itemKey={index} className={"session-item" + ((index > 10) ? " hidden" : "")}>
                                        <CAccordionHeader>
                                            <CRow className="w-100">
                                                <CCol md={1}>
                                                    {
                                                        (userSession.devicetype === "smartphone") ? <SmartphoneIcon /> :
                                                        (userSession.devicetype === "desktop") ? <DesktopWindowsIcon /> :
                                                        (userSession.devicetype === "tablet") ? <TabletMacIcon /> :
                                                        <DevicesIcon />
                                                    }
                                                </CCol>
                                                <CCol md={3}>
                                                    {moment.utc(userSession.sessionstartdate).local().format(dateFormat + " " + timeFormat)}
                                                </CCol>
                                                <CCol md={3}>
                                                    {userSession.osname ?? userSession.clientname}
                                                </CCol>
                                                <CCol md={5}>
                                                    <DoneIcon />&nbsp;
                                                    {
                                                        (userSession.authenticationtypedesc === "TwoFactor" || userSession.authenticationtypedesc === "TrustedDevice") 
                                                        ? t('profile.labels.verifiedwith2f')
                                                        : t('profile.labels.successfulsignin')
                                                    }
                                                </CCol>
                                            </CRow>
                                        </CAccordionHeader>
                                        <CAccordionBody style={{ padding: "10px 8px" }}>
                                            <CRow className="w-100">
                                                <CCol xs={3}><b>{t('profile.activity.osname')}</b></CCol>
                                                <CCol xs={3}><b>{t('profile.activity.ipaddress')}</b></CCol>
                                                <CCol xs={3}><b>{t('profile.activity.browser')}</b></CCol>
                                                <CCol xs={3}><b>{t('profile.activity.version')}</b></CCol>
                                                <CCol xs={3}>{userSession.osname ?? "--"}</CCol>
                                                <CCol xs={3}>{userSession.ip}</CCol>
                                                <CCol xs={3}>{userSession.clientname}</CCol>
                                                <CCol xs={3}>{userSession.clientversion}</CCol>
                                            </CRow>
                                        </CAccordionBody>
                                    </CAccordionItem>
                                ))
                            }
                           <CAccordionItem onClick={showMore} style={{ borderTop: "1px solid #E6EAF2", borderLeft: 0, borderRight: 0, borderBottom: 0, padding: "10px", cursor: "pointer", borderBottomLeftRadius: "4px", borderBottomRightRadius: "4px" }} className={"text-center show-more-item" + ((componentState.sessions && componentState.sessions.length <= 10) ? " hidden" : "")}>
                                <span style={{ width: "100%" , color: "#0070E4", fontWeight: "bold" }}>{t('global.buttons.text.showmore')}</span>
                            </CAccordionItem>
                        </CAccordion>
                    </div>
                }
            </CCardBody>
        </CCard>
    );
}

export default RecentActivity;