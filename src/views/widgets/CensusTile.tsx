import { CCol } from "@coreui/react-pro";
import { CustomFlexCard } from "./WidgetStyledComponents";
import { ReactNode } from "react";


interface DashboardTileProps {
    header: string,
    text: any,
    onClick?: () => void,
    children?: ReactNode,
}

const DashboardTile = ({ header, text, children, onClick}: DashboardTileProps) => {
    return (
        <CCol xs={4} className="my-2">
            <CustomFlexCard className="clickable" onClick={onClick} style={{ height: '100px' }}>
            <div className="fs-6 fw-normal" style={{ textTransform: 'initial', textAlign: "center" }} >{header}</div>
            <>
                <div className="fs-3 fw-semibold mt-2">{text}</div>
                {children}
            </>
            </CustomFlexCard>
        </CCol>
    );
}

export default DashboardTile;
