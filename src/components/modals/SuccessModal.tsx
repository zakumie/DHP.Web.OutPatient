import { CButton, CModal, CModalBody } from "@coreui/react-pro"
import { t } from "i18next"
import { ModalFooter } from "./ModalFooter"
import { ModalHeader } from "./ModalHeader"

interface ConfirmModalProps {
    title:string;
    success: boolean;
    message: string | null;
    visible: boolean;
    onClose: () => void;
}

export const SuccessModal = ({title, success, message, onClose, visible}: ConfirmModalProps) => {
    return (
        <CModal
            className="show d-block"
            alignment="center"
            backdrop="static"
            keyboard={false}
            portal
            visible={visible}
            onClose={onClose}
        >
            <ModalHeader titleCode={title} />
            <CModalBody>
                <p>{success ? t('externalinterface.labels.importmodalsuccess') : t('externalinterface.labels.importmodalfail')}</p>
                <p>{message}</p>
            </CModalBody>
            <ModalFooter>
                <>
                    <CButton className="app-cancel-btn me-2" onClick={onClose}>
                        {t('global.buttons.text.ok')}
                    </CButton>
                </>
            </ModalFooter>
        </CModal>
    )

}