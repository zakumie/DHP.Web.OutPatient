import { CCard, CCardBody, CCol, CListGroup, CListGroupItem, CRow, CTabContent, CTabPane } from "@coreui/react-pro";
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import SupportIcon from '@mui/icons-material/Support';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import RestoreIcon from '@mui/icons-material/Restore';
import CreateIcon from '@mui/icons-material/Create';
import PasswordOutlinedIcon from '@mui/icons-material/PasswordOutlined';
import AddModeratorOutlinedIcon from '@mui/icons-material/AddModeratorOutlined';
import { useEffect, useState } from "react";
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import General from "../../views/account/General";
import Privacy from "../../views/account/Privacy";
import Password from "../../views/account/Password";
import LanguagesAndRegions from "../../views/account/LanguagesAndRegions";
import TwoFactorsAuthentication from "../../views/account/TwoFactorsAuthentication";
import { t } from "i18next";
import { useSelector } from "react-redux";
import RecentActivity from "../../views/account/RecentActivity";
import { ESignature } from "../../views/account/ESignature";
import Support from "../../views/account/Support";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import { userSelector } from "selectors/rootSelectors";

export default function Profile() {

    const [activeTab, setActiveTab] = useState(1);
    const user = useSelector(userSelector)
    const [canViewAppointment, canAccessRounding] = useCheckUserPermissions(["VIEW_APPOINTMENT", "ACCESS_ROUNDING"])

    useEffect(() => {
        if (sessionStorage.getItem("__psv") !== null) {
            setActiveTab(parseInt(sessionStorage.getItem("__psv")!));
            sessionStorage.removeItem("__psv");
        }
    }, [])

    return (
        <CCard className="min-vh-100-calc d-flex flex-row">
            <CCardBody style={{ padding: "24px" }}>    
                <CRow className="w-100">
                    <CCol xs={12}>
                        <b style={{ fontSize: "14px" }}>Profile Settings</b>
                    </CCol>    
                </CRow>        
                <CRow className="w-100 mt-4">
                    <CCol xs={12} md={6} lg={3}>
                        <CCard>
                            <CCardBody className="p-0">
                                <CListGroup className="profile-tabs">
                                    <CListGroupItem onClick={() => { setActiveTab(1) }} active={activeTab === 1} ><SettingsOutlinedIcon /> {t('profile.tabs.general')}</CListGroupItem>
                                    <CListGroupItem onClick={() => { setActiveTab(3) }} active={activeTab === 3}><PasswordOutlinedIcon /> {t('profile.tabs.password')}</CListGroupItem>
                                    <CListGroupItem onClick={() => { setActiveTab(4) }} active={activeTab === 4}><AddModeratorOutlinedIcon /> {t('profile.tabs.twofactorsauthentication')}</CListGroupItem>
                                    {
                                        canViewAppointment && canAccessRounding && <CListGroupItem onClick={() => { setActiveTab(9) }} active={activeTab === 9}><NotificationsActiveOutlinedIcon /> {t('profile.tabs.notifications')}</CListGroupItem>
                                    }
                                    <CListGroupItem onClick={() => { setActiveTab(8) }} active={activeTab === 8}><CreateIcon /> {t('profile.tabs.esignature')}</CListGroupItem>
                                    <CListGroupItem onClick={() => { setActiveTab(5) }} active={activeTab === 5}><LanguageOutlinedIcon /> {t('profile.tabs.languagesandregions')}</CListGroupItem>                                    
                                    <CListGroupItem onClick={() => { setActiveTab(6) }} active={activeTab === 6}><RestoreIcon /> {t('profile.tabs.recentactivity')}</CListGroupItem>
                                    <CListGroupItem onClick={() => { setActiveTab(7) }} active={activeTab === 7}><SecurityOutlinedIcon /> {t('profile.tabs.privacy')}</CListGroupItem>
                                    <CListGroupItem onClick={() => { setActiveTab(10) }} active={activeTab === 10}><SupportIcon /> {t('profile.tabs.support')}</CListGroupItem>
                                    </CListGroup>
                            </CCardBody>
                        </CCard>
                    </CCol>
                    <CCol xs={12} md={6} lg={6} className="mh30rem">
                        <CTabContent>
                            <CTabPane role="tabpanel" aria-labelledby="general-tab" visible={activeTab === 1}>
                                <General />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="password-tab" visible={activeTab === 3}>
                                <Password />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="two-factors-authentication-tab" visible={activeTab === 4}>
                                <TwoFactorsAuthentication />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="languages-and-regions-tab" visible={activeTab === 5}>
                                <LanguagesAndRegions />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="activity-tab" visible={activeTab === 6}>
                                <RecentActivity />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="privacy-tab" visible={activeTab === 7}>
                                <Privacy />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="esignature-tab" visible={activeTab === 8}>
                                <ESignature user={user} />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="support-tab" visible={activeTab === 10}>
                                <Support />
                            </CTabPane>                         
                        </CTabContent>
                    </CCol>
                </CRow>
            </CCardBody>
        </CCard>        
    )
}