import { CButton, CModal, CModalBody } from "@coreui/react-pro"
import { t } from "i18next"
import { useEffect } from "react"
import { changeComponentState } from "../../actions/authActions"
import store from "../../store"
import { ModalFooter } from "./ModalFooter"
import { ModalHeader } from "./ModalHeader"

interface ConfirmModalProps {
    confirmFunction?: any
    confirmTitle: string
    confirmMessage: string | JSX.Element | null
    handleVisible: (bool: boolean) => void
    visible: boolean
    cancelLabel?: string
    okLabel?: string
    okClassName?: string
}

/**
 * @param {any} confirmFunction
 * @param {string} message
 * @param {(bool: boolean) => void} handleVisible
 * @param {boolean} visible
 * @param {string} cancleLabel
 * @param {string} okLabel
 */
export const ConfirmModal = ({
    confirmFunction,
    confirmMessage,
    confirmTitle,
    handleVisible,
    visible,
    cancelLabel,
    okLabel,
    okClassName
}: ConfirmModalProps) => {
    const handleClose = () => handleVisible(false)
    const handleClick = () => {
        handleVisible(false);
        store.dispatch(changeComponentState(false));
        if (confirmFunction) confirmFunction();
        return ConfirmModal;
    }
    useEffect(() => {
    }, [visible])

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
            <ModalHeader titleCode={confirmTitle} />
            <CModalBody>
                {confirmMessage}
            </CModalBody>
            <ModalFooter>
                <>
                    <CButton className="app-cancel-btn-2 me-2" onClick={handleClose}>
                        {cancelLabel ? cancelLabel : t('global.buttons.text.stay')}
                    </CButton>
                    <CButton color="info" className="btn-main" onClick={handleClick}>
                        {okLabel ? okLabel : t('global.buttons.text.leave')}
                    </CButton>
                </>
            </ModalFooter>
        </CModal>
    )

}