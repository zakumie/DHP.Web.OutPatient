import { CCard, CCardBody, CCardHeader, CCol } from "@coreui/react-pro"
import { t } from "i18next";
import { IMenuItem, PopulateChildMenuItems } from "../../helpers/MenuHelper"


function ParentNavigationPage(props: { parentItem: IMenuItem }) {
    let itemImg = require(`../../assets/images/${props.parentItem.item.iconPath ?? props.parentItem.item.menuIconPath}`);
    return (<CCard className="min-vh-100-calc">
        <CCardBody>
            <CCol md={12}>
                <CCard>
                    <CCardHeader className="pt-3">
                        <img className="menu-icon" src={itemImg} alt={t('features.' + props.parentItem.item.id) ?? props.parentItem.item.name} />
                        <span className="parent-item-text">{t('features.' + props.parentItem.item.id) ?? props.parentItem.item.name}</span>
                    </CCardHeader>
                    <CCardBody>
                        <span className="menu-tile-container">
                            {
                                PopulateChildMenuItems(props.parentItem)
                            }
                        </span>
                    </CCardBody>
                </CCard>
            </CCol>
        </CCardBody>
    </CCard>
    )
}

export default ParentNavigationPage
