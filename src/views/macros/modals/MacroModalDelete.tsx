import { CButton, CModal, CModalBody } from "@coreui/react-pro"
import { t } from "i18next"

// components
import { ModalFooter } from "../../../components/modals/ModalFooter"
import { ModalHeader } from "../../../components/modals/ModalHeader"

interface IMacroModalDeleteProps {
    macroKey: string | undefined,
    onDelete: () => Promise<void>,
    onCancel: () => void,
    visible: boolean
}

const MacroModalDelete = ({
  macroKey,
  visible,
  onDelete,
  onCancel
}: IMacroModalDeleteProps) => {    
    return (
        <CModal
            className="show d-block"
            alignment="center"
            backdrop="static"
            keyboard={false}
            portal
            visible={visible}
            onClose={onCancel}
        >
            <ModalHeader titleCode={t('macro.modals.deletemacrotitle')} />
            <CModalBody>{`${t('macro.modals.texts.deletemacrotext')}${macroKey ?? ''}`}</CModalBody>
            <ModalFooter>
                <>
                    <CButton className="app-cancel-btn me-2" onClick={onCancel}>
                        {t('global.buttons.text.close')}
                    </CButton>
                    <CButton className="app-delete-btn ms-2" onClick={onDelete}>
                        {t('global.buttons.text.delete')}
                    </CButton>
                </>
            </ModalFooter>
        </CModal>
    )

}

export default MacroModalDelete