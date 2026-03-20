import { useState } from 'react'
import { cilUser, cilAccountLogout } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { useTranslation } from 'react-i18next'
import { IMenuItem, IsSPAModeEnabled } from 'helpers/MenuHelper'
import { profileItemId } from 'constants/globalConstants'
import { useSelector } from 'react-redux'
import { RootState } from 'reducers'
import { t } from 'i18next'
import { logout } from 'helpers/LoginHelper'
import Box from '@mui/material/Box';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import { SxProps } from '@mui/system';
import moment from 'moment'
import { KeyValuePair } from 'services/AdministrationService'
import configData from 'config.json'
import { CTooltip } from '@coreui/react-pro'
import { useGlobalContext } from 'hooks/useCustomContexts'
import SettingIcon from "assets/images/menu-icons/setting.svg"


export const ProfileItem: IMenuItem = {
    item: {
        id: profileItemId,
        entityid:profileItemId,
        name: t('features.' + profileItemId),
        virtualPath: 'account/Profile'
    },
    children: []
}

const AppHeaderDropdown = () => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
    const [open, setOpen] = useState(false);
    
    const LoadMyProfile = (selectedView?: number | undefined) => {
        if(selectedView){
          sessionStorage.setItem("__psv",selectedView.toString());
        }
        if(IsSPAModeEnabled(claims)) {            
           globalInfo?.addTab(ProfileItem);
        }
        else{
            window.location.replace("/account/Profile");
        }
    }

    const handleClick = () => {
        setOpen((prev) => !prev);
      };
    
      const handleClickAway = () => {
        setOpen(false);
      };
    
      const styles: SxProps = {
        position: 'absolute',
        top: 40,
        right: 0,
        left: -200,
        width: 220,
        border: '2px solid #f8f9f9',
        p: 1,
        bgcolor: 'background.paper',
        boxShadow: "2px 5px 5px #808080"
      };

    return (<>
    <ClickAwayListener
      mouseEvent="onMouseDown"
      touchEvent="onTouchStart"
      onClickAway={handleClickAway}
    >
      <Box sx={{ position: 'relative' }} style={{ marginTop: '5px', marginLeft: "10px" }}>
        <span onClick={handleClick} style={{ cursor:"pointer"}}>
          <img data-test-id="header-settings-button" src={SettingIcon} width="20" height="20" style={{ marginTop: "5px" }}/>
        </span>
        {open ? (
          <Box sx={styles} className="border-end border-bottom border-5">
              <span className="d-flex w-100">
                    <span className='text-align-right'>                        
                        <CTooltip content={t('header.lastactivitytooltip')}>
                            <p onClick={() => {setOpen(false);LoadMyProfile(6);}} style={{fontSize:"14px" , cursor: "pointer"}}><i>{t('header.lastlogin')}: {moment.utc(user?.lastlogin).local().format(dateFormat + " " + timeFormat)}</i></p>
                        </CTooltip>                        
                        <span onClick={() => {setOpen(false);LoadMyProfile();}} style={{ color: "#0075c6", cursor: "pointer"}}><CIcon icon={cilUser} />{t('header.profilelink')}</span>
                    </span>
              </span>
              <span onClick={() => {setOpen(false);logout();}} style={{ color: "#0075c6", cursor: "pointer", float:'right' , textAlign: "right", padding:"15px", marginRight:"-10px" , marginBottom:"-8px" }}>
                  <CIcon icon={cilAccountLogout}/> {t('header.logoutlink')}
              </span>
          </Box>
        ) : null}
      </Box>
    </ClickAwayListener>
    </>        
    )
}

export default AppHeaderDropdown
