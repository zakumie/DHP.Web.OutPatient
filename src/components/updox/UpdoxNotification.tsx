import { memo, useEffect, useState } from "react";
import UpdoxService from "../../services/UpdoxService";
import UpdoxIcon from './../../assets/images/updox/UpdoxIconColor.svg';
import UpdoxIconGray from '../../assets/images/updox/UpdoxIconGray.svg'
import Spinner from "../loader/Spinner";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import configData from '../../config.json'
import { useSelector } from "react-redux";
import { RootState } from "../../reducers";
import { Box } from "@mui/material";
import OrganizationService from "../../services/OrganizationService";
import { User } from "../../services/AdministrationService";
import { CTooltip } from "@coreui/react-pro";
import { t } from "i18next";

const UpdoxNotification = () => {

    const globalInfo = useGlobalContext();
    const [isLoading, setIsLoading] = useState(false)
    const [orgAccountId, setOrgAccountId] = useState("")
    const [canAccessUpdox, setCanAccessUpdox] = useState(false)
    const updoxService = new UpdoxService();
    const user: User = useSelector((state: RootState) => state.auth.user);

    useEffect(() => {      
        handleStorageOrgId()  
        window.addEventListener('storage', handleStorageOrgId)
        return () => {
            window.removeEventListener('storage', handleStorageOrgId)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleStorageOrgId = async () => {
        const orgId = sessionStorage.getItem("sorgid")
        if (orgId) {
            const organizationService = new OrganizationService()
            const organization = await organizationService.GetOrganizationById(orgId)
            if (organization.updoxaccountid) {
                setOrgAccountId(organization.updoxaccountid)
            } else {
                setOrgAccountId("")
                setCanAccessUpdox(false)
            }
        }
    }

    const callUpdoxSSO = async () => {    
        try {
            setIsLoading(true)
            const ssoURL = await updoxService.GetSsoUrl(user.email.toLowerCase(), orgAccountId.toLowerCase());
            window.open(ssoURL, "updoxwindow")
        } catch (e) {
            console.error(e)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        const checkUpdoxUserExists = async () => {
            const getUpdoxUserExists = async (id: string, callback?: () => Promise<boolean>) => {
                const userExists = await updoxService.GetUserExists(id.toLowerCase(), orgAccountId.toLowerCase())
                if (userExists === null || userExists === false) {
                    setCanAccessUpdox(false)
                } else {
                    if (callback) {
                        callback()
                    }
                    setCanAccessUpdox(HasUserPermission(configData.PERMISSIONS.UPDOX_ACCESS, globalInfo?.Permissions))
                }
            }
            if (user && globalInfo) {
                await getUpdoxUserExists(user.email)
            }
        }
        if (orgAccountId.length > 0) {
            checkUpdoxUserExists()
        }
    }, [user, orgAccountId, globalInfo?.Permissions])

    return (
        <>
            <Box className='updox-notification' sx={{ position: 'relative' }}>
                {
                    canAccessUpdox ?
                    <div onClick={callUpdoxSSO} className="btn position-relative pt-0 pb-0 pe-0">
                        <CTooltip content={t('updox.notificationtooltip')}>
                            <img src={UpdoxIcon} alt="Updox" style={{ width: '20px' }}/>
                        </CTooltip>
                    </div> :
                    <div style={{ cursor: 'default' }} className="btn position-relative pt-0 pb-0 pe-0">
                        <img src={UpdoxIconGray} alt="Updox" style={{ width: '20px' }}/>
                    </div>
                }
            </Box>
            {isLoading && <Spinner/>}
        </>
    ) 
}

export default memo(UpdoxNotification);