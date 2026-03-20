import { CButton } from "@coreui/react-pro";
import { t } from "i18next";
import { useSelector } from "react-redux";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import InformationExchangeIcon from 'assets/images/dataSource/InformationExchangeIcon.svg';
import { RootState } from "reducers";

const hasHGAccessSelector = (state: RootState) => state.auth.hasHealthGorillaAccess;

const HealthGorillaDataButton = ({onClick}: {onClick: (e:React.MouseEvent<HTMLElement>) => void}) => {
    const hasHealthGorillaAccess = useSelector(hasHGAccessSelector);

    if(!hasHealthGorillaAccess) return null;

    return (
        <OverflowToolTip
            title={`${t('healthgorilla.tooltips.informationexchange')}`}
            placement="top"
            arrow
        >
            <CButton
                className="d-flex align-items-center hg-data-button"
                variant="ghost"
                type="button"
                size="sm"
                onClick={onClick}
            >
                <img
                    className='hg-icon'
                    src={InformationExchangeIcon}
                    alt="healthGorilla-exchange"
                />
            </CButton>
        </OverflowToolTip>
    )
}

export default HealthGorillaDataButton;