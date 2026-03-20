import { CButton, CModal, CModalBody, CModalFooter, CModalHeader, CModalTitle } from "@coreui/react-pro"
import { ModalFooter } from "./ModalFooter";
import { t } from "i18next";
import { IdentityResult } from "services/AdministrationService";
import { useState } from "react";
import { IdentityError } from "helpers/ErrorsHelper";
import { Severity } from "components/notifications/GeneralSnackBar";
import { useAlert } from "hooks/useAlert";
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { PrimaryButton } from "components/buttons/PrimaryButton";
import { TertiaryButton } from "components/buttons/TertiaryButton";

interface DeleteConfirmationProps {
    visible: boolean;
    setVisible: (visible: boolean) => void;
    deleteFn: (...args: any[]) => Promise<boolean | IdentityResult>
    callback: (() => Promise<void>) | (() => void);
    bodyText?: string;
    title?: string;
    successMessage: string;
}

export const DeleteConfirmationModal = ({visible, setVisible, deleteFn, callback, successMessage, title="Delete Confirmation", bodyText="Are you sure you want to delete this item?"}: DeleteConfirmationProps) => {

    const alert = useAlert()
    const [errors, setErrors] = useState<IdentityError[]>([])
    const handleClose = () => setVisible(false)

    const handleClick = async () => {
        const operationResult = await deleteFn();
        if ((typeof operationResult === "boolean" && operationResult) || (typeof operationResult === "object" && operationResult.succeeded)) {
            alert(Severity.Success, successMessage)
            callback()
            handleClose()
        } else {
            if (typeof operationResult === "object" && operationResult.errors) {
                setErrors(operationResult.errors)
            }
        }
    }

    return (
        <CModal
            className="show d-block"
            alignment="center"
            backdrop="static"
            keyboard={false}
            portal
            visible={visible}
            onClose={handleClose}
        >
            <CModalHeader closeButton={false} style={{ padding: "18px", color: "white", fontWeight: "bold", backgroundColor: "#051923" }}>
                <CModalTitle style={{ fontWeight: "bold" }}>{title}</CModalTitle>
                <div style={{ cursor: "pointer" }} onClick={handleClose}>
                    <CloseOutlinedIcon />
                </div>
            </CModalHeader>
            <CModalBody className="text-center" style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "24px", alignItems: "center" }}>
                <WarningAmberOutlinedIcon sx={{ width: "48px", height: "48px", fill: "#6B7A99" }} />
                <span style={{ fontSize: "14px", lineHeight: "28px" }}>{bodyText}</span>
            </CModalBody>
            <CModalFooter style={{ padding: "18px" }}>
                <TertiaryButton onClick={handleClose}>
                    {t('global.buttons.text.close')}
                </TertiaryButton>
                <PrimaryButton style={{ backgroundColor: "#FF0000" }} onClick={handleClick}>
                    {t('global.buttons.text.delete')}
                </PrimaryButton>
            </CModalFooter>
        </CModal>
    )

}