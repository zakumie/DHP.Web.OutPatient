import { CTooltip } from "@coreui/react-pro";
import { t } from "i18next";
import { useSelector } from "react-redux";
import { IMenuItemProps, IsSPAModeEnabled } from "../../helpers/MenuHelper";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { RootState } from "../../reducers";
import { dashboardItemId } from "constants/globalConstants";

const activeTabSelector = (state: RootState) => state.auth.activeTab;

function SideBarMenuItem({ imagePath, item }: IMenuItemProps) {
    const globalContext = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);
    const activeTab: string = useSelector(activeTabSelector) ?? dashboardItemId;
    const sideBarReduced = useSelector((state: RootState) => state.auth.sideBarReduced);

    const claims = user?.claims;
    const GoToLink = (link: string) => {
        window.location.replace("/" + link);
    }
    return (<>
        {sideBarReduced ?
        <CTooltip content={item.item.name} placement="right">
            <span data-test-id={`${item.item.virtualPath}-side-menu-btn`} className={`float-menu-icon-container ${activeTab === item.item.id ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '8px 5px' }} onClick={() => { (IsSPAModeEnabled(claims)) ? globalContext?.addTab(item) : GoToLink(item.item.virtualPath) }}>
                <img className="menu-icon" src={imagePath} alt={t('features.' + item.item.id)??item.item.name} /><span className="menu-icon-feature-name">{t('features.' + item.item.id)??item.item.name}</span>    
            </span>
        </CTooltip>
        : <span data-test-id={`${item.item.virtualPath}-side-menu-btn`} className={`float-menu-icon-container ${activeTab === item.item.id ? 'active' : ''}`} onClick={() => { (IsSPAModeEnabled(claims)) ? globalContext?.addTab(item) : GoToLink(item.item.virtualPath) }}>
            <img className="menu-icon" src={imagePath} alt={t('features.' + item.item.id)??item.item.name} /><span className="menu-icon-feature-name">{t('features.' + item.item.id)??item.item.name}</span>    
        </span>
        }
    </>);

}

export default SideBarMenuItem