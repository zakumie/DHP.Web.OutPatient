import { CCol, CSpinner } from "@coreui/react-pro"
import { DashboardCard } from "views/widgets/WidgetStyledComponents"

interface DashboardTileProps {
    cardLength: number
    cardText: string
    cardValue: number
    selected?: boolean
    onClickFn?: () => void
    isLoading?: boolean
}

const DashboardTile = ({cardLength, cardText, cardValue, selected = false, onClickFn, isLoading}: DashboardTileProps) => {
    const CardWrapper = ({ onClickFn, children }: { onClickFn?: () => void, children: JSX.Element }) => ( onClickFn ? 
        <div 
            className={"clickable"} 
            onClick={onClickFn}
            >
            {children}
        </div> :
        children
    );

    const cardClass = `selectable${selected ? ' selected' : ''}`;
    return (
        <CCol xs={cardLength}>
            <CardWrapper onClickFn={onClickFn}>
                <DashboardCard className={cardClass}>
                    {cardText}
                    {isLoading ? <CSpinner color="primary" variant="grow" size="sm"/> : <b style={{ fontSize: "20px" }}>{cardValue}</b>}
                </DashboardCard>
            </CardWrapper>
        </CCol>
    )
}

export default DashboardTile;