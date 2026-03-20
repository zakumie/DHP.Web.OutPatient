import { CContainer, CHeader, CHeaderNav } from '@coreui/react-pro'
import AppHeaderDropdown from '../header/AppHeaderDropdown'
import AppHeaderUser from '../header/AppHeaderUser'
import { brandName } from "../../helpers/GlobalHelper"
import OrganizationSelectControl from '../../views/application/OrganizationSelectControl'
import CurrentDateTime from '../datetime/CurrentDateTime'
import DrFirstNotifications from '../drfirst/DrFirstNotifications'
import UpdoxNotification from '../updox/UpdoxNotification'
import ProviderChatHeader from 'pages/provider-chat/ProviderChatHeader'

export function AppHeader() {    
    return (
        <CHeader position="fixed">
            <CContainer fluid style={{ overflowX: 'inherit' }}>    
                <CHeaderNav>                    
                    {brandName}                        
                </CHeaderNav> 
                <CHeaderNav>

                </CHeaderNav>  
                <CHeaderNav>
                    <div className='text-end' style={{ paddingRight: '10px' }}>
                        <OrganizationSelectControl />
                        <CurrentDateTime/>
                    </div>
                    <AppHeaderUser />
                    <DrFirstNotifications/>
                    <ProviderChatHeader/>
                    <UpdoxNotification />   
                    <AppHeaderDropdown />
                </CHeaderNav>
            </CContainer>            
        </CHeader>
    )
}