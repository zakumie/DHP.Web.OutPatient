import { useRef } from 'react';
import { useSelector } from 'react-redux';
import { CContainer, CModal, CModalBody } from '@coreui/react-pro';

import { GlobalContextProvider } from '../../contexts/GlobalContext';

import { IsSPAModeEnabled } from '../../helpers/MenuHelper';

import { RootState } from '../../reducers';
import Password from '../../views/account/Password';
import Spinner from '../loader/Spinner';
import { NavigationMenu } from '../navmenu/NavigationMenu';
import AppBreadcrumb from './AppBreadcrumb';
import AppContent from './AppContent';
import { AppHeader } from './AppHeader';
import AppNavigationToolbar from './AppNavigationToolbar';
import { CurrentUserProvider } from 'modules/current-user';
import { useInactivityTracking } from 'modules/inactivity-tracking';
import { ConnectionProvider } from 'contexts/ConnectionContext';
import { SignalRConnectionProvider } from 'contexts/SignalRConnectionContext';
import { AariChatProvider } from 'contexts/AariChatContext';
import { RoomProvider } from 'contexts/RoomContext';
import { CacheProvider } from 'contexts/CacheContext';
import { ProviderChatConnectionProvider } from 'pages/provider-chat/ProviderChatContext';
import { TwilioPhoneCallProvider } from 'modules/twilio-phone-call';
import { JobContext, JobProvider } from 'contexts/JobContext';

function Layout() {
    const user = useSelector((state: RootState) => state.auth.user);
    const sideBarReduced = useSelector((state: RootState) => state.auth.sideBarReduced);
    const claims = user?.claims;
    const appRef = useRef(null)
    const isSPAModeEnabled = IsSPAModeEnabled(claims);
    useInactivityTracking();

    return (
        <TwilioPhoneCallProvider
            devMode={false}
            controlPosition={'middle'}
        >
            <RoomProvider>
                <GlobalContextProvider>
                    <CacheProvider>
                        <CurrentUserProvider value={user}>
                            <SignalRConnectionProvider>
                                <JobProvider>
                                <AariChatProvider>
                                    <ConnectionProvider>
                                        <ProviderChatConnectionProvider>
                                            <div className="wrapper d-flex flex-column min-vh-100 dark:bg-transparent" ref={appRef}>
                                        {
                                            (!user) ? <Spinner /> :
                                                (user.requireschangepassword) ?
                                                    <CModal alignment="center" size="lg" backdrop="static" visible>
                                                        <CModalBody>
                                                            <Password isForForcePasswordChange />
                                                        </CModalBody>
                                                    </CModal>
                                                    : <>
                                                        <AppHeader />
                                                        <CContainer className='float-container' fluid>
                                                            <NavigationMenu />
                                                            <div className={`${(sideBarReduced) ? "float-child-tabs collapsed" : "float-child-tabs expanded"}`}>
                                                                {
                                                                    (isSPAModeEnabled) ? <AppNavigationToolbar /> : <AppBreadcrumb />
                                                                }
                                                                <div className={`body flex-grow-1 ${!isSPAModeEnabled && "mt-non-tabular-app-content-container"}`}>
                                                                    <AppContent />
                                                                </div>
                                                            </div>
                                                        </CContainer>
                                                    </>
                                        }
                                            </div>
                                        </ProviderChatConnectionProvider>                                    
                                    </ConnectionProvider>
                                </AariChatProvider>
                                </JobProvider>
                            </SignalRConnectionProvider>
                        </CurrentUserProvider>
                    </CacheProvider>
                </GlobalContextProvider>
            </RoomProvider>
        </TwilioPhoneCallProvider>
    );

}

export default Layout 
