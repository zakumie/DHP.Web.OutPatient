import { CLink } from "@coreui/react-pro";
import { t } from "i18next";
import { useSelector } from "react-redux";
import { IMenuItemProps, IsSPAModeEnabled } from "../../helpers/MenuHelper";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { RootState } from "../../reducers";

function MenuItem({imagePath,item}: IMenuItemProps) {
    const globalInfo = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    let itemElement = <span className="menu-icon-container">
    <img className="menu-icon" src={imagePath} alt={t('features.' + item.item.id)??item.item.name} /><span className="menu-icon-feature-name">{t('features.' + item.item.id)??item.item.name}</span>
</span>

    return (IsSPAModeEnabled(claims) 
            ? (<span  onClick={() => {globalInfo?.addTab(item)}}>{itemElement}</span>) 
            : <CLink href={item.item.virtualPath}>{itemElement}</CLink>
    );

}

export default MenuItem