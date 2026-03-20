import { CCol, CSpinner, CTooltip } from "@coreui/react-pro"
import { cilInfoCircle } from '@coreui/icons-pro';
import { DashboardCard } from "../WidgetStyledComponents"
import { t } from "i18next"
import CIcon from "@coreui/icons-react";

interface CustomCardProps {
    cardLength: number
    cardText: string
    cardValue: number
    isDashboardLoading: boolean
    cardClassBoolean?: boolean
    onClickFn?: () => void
    isLoading?: boolean,
    toolTipText?: string,
}

export const CustomCard = ({cardLength, cardText, cardValue, isDashboardLoading, cardClassBoolean, onClickFn, isLoading, toolTipText, }: CustomCardProps) => {
    const CustomCardWrapper = ({ onClickFn, children }: { onClickFn?: () => void, children: JSX.Element }) => {
        if(!onClickFn) return children;
        return (
            <div className={isDashboardLoading ? "" : "clickable"} onClick={isDashboardLoading ? undefined : onClickFn}>
                {children}
            </div>
        );
    }

    const tooltip = toolTipText ?
        <span style={{paddingLeft: '5px'}}>
            <CTooltip content={toolTipText} placement="right">
                <CIcon icon={cilInfoCircle} size='sm' color="info" />
            </CTooltip>
        </span>
        : null;


    return (
        <CCol xs={cardLength}>
            <CustomCardWrapper onClickFn={onClickFn}>
                <DashboardCard className={cardClassBoolean !== undefined ? `${isDashboardLoading ? "selectable-disabled" : "selectable"}${cardClassBoolean ? " selected" : ""}` : undefined}>
                    <span>
                        {cardText}
                        {tooltip}
                    </span>
                    {isLoading ? <CSpinner color="primary" variant="grow" size="sm"/> : <b style={{ fontSize: "20px" }}>{cardValue}</b>}
                </DashboardCard>
            </CustomCardWrapper>
        </CCol>
    )
}