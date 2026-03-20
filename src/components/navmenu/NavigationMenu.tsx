import { CTooltip } from "@coreui/react-pro";
import { t } from "i18next";
import { useSelector } from "react-redux";
import { setSideBarReducred as setSideBarReduced } from "../../actions/authActions";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import { IMenuItem, PopulateChildMenuItems } from "../../helpers/MenuHelper";
import { RootState } from "../../reducers";
import configData from "../../config.json"
import store from "../../store";
import SearchBar from "../../views/search/SearchBar";
import { useGlobalContext } from "../../hooks/useCustomContexts";

export const NavigationMenu = () => {
  const globalInfo = useGlobalContext();
  const sideBarReduced = useSelector((state: RootState) => state.auth.sideBarReduced);
  const canSearch = HasUserPermission(configData.PERMISSIONS.SEARCH_PATIENT,globalInfo?.Permissions);
  const navigationMenuClassName = `${sideBarReduced
    ? "float-child-menu folded"
    : "float-child-menu"} ${canSearch
      ? sideBarReduced
        ? "mt-search-sidebar-collapsed"
        : "mt-search-sidebar-expanded"
      : "" }`;

  const expandImg = require(`../../assets/images/menu-icons/expandnav.png`)
  const collapseImg = require(`../../assets/images/menu-icons/collapsenav.png`)
  const imagePath = sideBarReduced ? expandImg : collapseImg
  
  return (<>
        {(canSearch) ? <SearchBar /> :null}
        <div className={navigationMenuClassName} style={{ height: "100%" }}>
          {
            (globalInfo && globalInfo.MenuStructure) ?
              globalInfo.MenuStructure.map((item: IMenuItem, index: number) => {
                return PopulateChildMenuItems(item, index, true, sideBarReduced)
              }) : null
          }
          <span className={"resize-menu-icon-container"}>
          {sideBarReduced ?
            <CTooltip
              content={t('global.toolbar.tooltips.reducesidebar')}
              placement="right"
            >
              <img src={imagePath} className={"resize-menu-icon"} onClick={() => {store.dispatch(setSideBarReduced(!sideBarReduced))}}/>
            </CTooltip>
            : <img src={imagePath} className={"resize-menu-icon"} onClick={() => {store.dispatch(setSideBarReduced(!sideBarReduced))}}/>
          }
          </span>
        </div>
  </>)
}

