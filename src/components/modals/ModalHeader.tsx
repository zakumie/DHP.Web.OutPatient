import { CModalHeader, CModalTitle } from "@coreui/react-pro";
import { t } from "i18next";

interface ModalHeaderProps {
    titleCode?: string;
    title?: string;
    closeButton?: boolean
    headerColor?: string
    selectedParts?: boolean
}

export const ModalHeader = ({titleCode, title, closeButton, headerColor = '#051923', selectedParts}: ModalHeaderProps) => {
    return (
        <CModalHeader id={`${titleCode}-modal-header`} closeButton={closeButton} style={{ paddingLeft: '18px', backgroundColor: (selectedParts ? '#051923' : headerColor), color: 'white' }}>
            <CModalTitle className="fw-bold" style={{ fontSize: "20px" }}>{title ? title : t(titleCode!)}</CModalTitle>
        </CModalHeader>
    )

}
