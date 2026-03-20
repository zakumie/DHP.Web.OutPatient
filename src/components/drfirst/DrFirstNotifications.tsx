import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { t } from 'i18next';
import { CBadge, CTooltip } from '@coreui/react-pro';
import Box from '@mui/material/Box';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import { SxProps } from '@mui/system';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../reducers'

import { setHasRcopiaAccount } from '../../actions/authActions';

import { useGlobalContext } from '../../hooks/useCustomContexts';
import { HasUserPermission } from '../../helpers/GlobalHelper';

import Spinner from './../../components/loader/Spinner';

import configData from '../../config.json'
import eRXIconActive from './../../assets/images/drfirst/eRXIconActive.svg';
import eRXIconInactive from './../../assets/images/drfirst/eRXIconInactive.svg';
//services
import DrFirstService, { GetNotificationsCountRequest, SsoRequest, StartupScreenType } from "../../services/DrFirstService";

const userHasRcopiaAccountSelector = (state: RootState) => state.auth.hasRcopiaAccount;

const displayedTypes = ['refill','rxchange','rx_pending','rx_need_signing'];
const displayedTypesToGroupsMap:{
  [key: string]: {
    text: string,
    startupScreen: StartupScreenType
  }
} = {
  refill: {
    text: t(`drfirst.notifications.refill`),
    startupScreen: "message"
  },
  rxchange: {
    text: t(`drfirst.notifications.rxchange`),
    startupScreen: "message"
  },
  rx_pending: {
    text: t(`drfirst.notifications.rxpending`),
    startupScreen: "report"
  },
  rx_need_signing: {
    text: t(`drfirst.notifications.rxneedsigning`),
    startupScreen: "report"
  }
}

type ERxNotificationGroup = {
  type: string,
  number: number,
  prescription: any[]
}

const DrFirstNotifications = () => {
  const globalInfo = useGlobalContext();
  const dispatch = useDispatch();
  const userHasRcopiaAccount = useSelector(userHasRcopiaAccountSelector);

  const [orgId, setOrgId] = useState<string>(sessionStorage.getItem("sorgid") ?? "");
  const [isLoading, setLoading] = useState<boolean>(false);
  const [notificationGroups, setNotificationGroups] = useState<ERxNotificationGroup[]>([]);
  const [open, setOpen] = useState<boolean>(false);

  const canViewPrescriptions = useMemo(() => {
    return HasUserPermission(configData.PERMISSIONS.VIEW_PRESCRIPTIONS, globalInfo?.Permissions);
  },[globalInfo?.Permissions]);

  const handleStorageOrgId = useCallback(() => {
    const orgId = sessionStorage.getItem("sorgid")
    if (orgId) {
      setOrgId(orgId)
    }
  },[])

  useEffect(() => {
    window.addEventListener('storage', handleStorageOrgId)
    return () => {
      window.removeEventListener('storage', handleStorageOrgId)
    }
  }, [handleStorageOrgId])

  useEffect(() => {
    const init = async () => {
      const drFirstService = new DrFirstService();
      const filter: GetNotificationsCountRequest = {
        ReturnPrescriptionIDs: "y",
        command: "get_notification_count",
        Type: "all"
      }

      try {
        const response = await drFirstService.GetDrFirstNotificationsCount(filter);

        if(!response || (response.status === "error" && response.error.code === "bad_provider_id")) {
          dispatch(setHasRcopiaAccount(false))
          return;
        }

        if(response.status === "ok") {
          dispatch(setHasRcopiaAccount(true))
          setNotificationGroups(response.notificationCountList.notificationCount.filter((notification:ERxNotificationGroup) => {
            return displayedTypes.includes(notification.type)
          }))
        }
      } catch (error) {
        console.error(error);
      }
    }
    if(orgId) init()
  },[dispatch, orgId]);

  const callDrFirstSSO = async (startupScreen:StartupScreenType) => {
    if(!userHasRcopiaAccount) return;

    const ssoRequest: SsoRequest = {
      locationId: orgId,
      startupScreen: startupScreen,
      limpMode: "y"
    }
    const drFirstService = new DrFirstService();
    try {
      setLoading(true);
      const GetSsoUrl: string = await drFirstService.GetSso(ssoRequest); 
      window.open(GetSsoUrl, "rcopiawindow")
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false);
    }
  }

  const notificationsCount = useMemo(():number | string => {
    const count = notificationGroups.reduce((acc:number, notification:any) => {
      return acc + notification.number
    }, 0);
    return count >= 100 ? '99+' : count
  }, [notificationGroups]);

  const handleClick = () => {
    setOpen((prev) => !prev);
  };

  const handleClickAway = () => {
    setOpen(false);
  };

  const styles: SxProps = {
      position: 'absolute',
      top: 45,
      right: 0,
      left: -114,
      width: 170,
      border: '2px solid #f8f9f9',
      p: 1,
      bgcolor: 'background.paper',
      boxShadow: "2px 5px 5px #808080"
  };

  if(!canViewPrescriptions) return <></>;

  if(!userHasRcopiaAccount) return (
    <div className='dr-first-notification'>
      <CTooltip placement='bottom' content={t('drfirst.messages.noaccounttooltip')}>
        <img src={eRXIconInactive} alt="+eRx" style={{ width: '36px', height: '20px' }}/>
      </CTooltip>
    </div>
  )

  return (
    <>
      <ClickAwayListener
        mouseEvent="onMouseDown"
        touchEvent="onTouchStart"
        onClickAway={handleClickAway}
      >
        <Box className="dr-first-notification" sx={{ position: 'relative' }}>
          <div onClick={handleClick} className="btn position-relative pt-0 pb-0 pe-0 ps-0">
            <img src={eRXIconActive} alt="+eRx" style={{ width: '36px', height: '20px' }}/>
            {Boolean(notificationsCount) && (
              <CBadge color="danger" position="top-end" size='sm' shape="rounded-pill">
                {notificationsCount}
              </CBadge>
            )}
          </div>
          {open ? (
            <Box sx={styles} className="border-end border-bottom border-5">
              {notificationGroups.map((notificationGroup:ERxNotificationGroup) => {
                const { text, startupScreen } = displayedTypesToGroupsMap[notificationGroup.type]
                return (
                  <div
                    key={notificationGroup.type}
                    className="d-flex w-100 pt-1 pb-1"
                    style={{ justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                    onClick={()=> callDrFirstSSO(startupScreen)}
                  >
                    <span>{text}</span>
                    <CBadge color={notificationGroup.number ? "danger" : "secondary"}>{notificationGroup.number}</CBadge>
                  </div>
                )
              })}
            </Box>
          ) : null}
        </Box>
      </ClickAwayListener>
      {isLoading && <Spinner/>}
    </>
  )
}

export default memo(DrFirstNotifications);
