import { memo } from 'react'
import { CModal, CModalBody, CButton } from '@coreui/react-pro';
import { ModalHeader } from 'components/modals/ModalHeader';
import { ModalFooter } from 'components/modals/ModalFooter';

type TWarningDLActionsProps = {
    onImportAndProceed: () => void;
    onProceed: () => void;
}

export const DLWarningActions = ({onImportAndProceed, onProceed}: TWarningDLActionsProps) => {
    return (
        <>
            <CButton
                className="primary-button me-2"
                onClick={onImportAndProceed}
            >
                Import and continue
            </CButton>
            <CButton 
                className="app-cancel-btn ms-2"
                onClick={onProceed}
            >
                Continue without importing
            </CButton>
        </>
    )
}

type TWarningProblemListDLActionsProps = {
    onImportActiveAndProceed: () => void;
    onImportHistoricalAndProceed: () => void;
    onProceed: () => void;
}

export const DLProblemListWarningActions = ({onImportActiveAndProceed, onImportHistoricalAndProceed, onProceed}: TWarningProblemListDLActionsProps) => {
    return (
        <>
            <CButton
                className="primary-button me-2"
                onClick={onImportActiveAndProceed}
            >
                Import to Active and continue
            </CButton>
            <CButton
                className="primary-button me-2"
                onClick={onImportHistoricalAndProceed}
            >
                Import to Historical and continue
            </CButton>
            <CButton 
                className="app-cancel-btn ms-2"
                onClick={onProceed}
            >
                Continue without importing
            </CButton>
        </>
    )
}

type TWarningModalProps = {
    visible: boolean;
    onCloseCallback: () => void;
    actions: React.ReactNode
}

const DataLookupWarning = ({visible, onCloseCallback, actions }: TWarningModalProps) => {
    return (
        <CModal alignment="center" size="lg" backdrop="static" visible={visible} onClose={onCloseCallback}>
            <ModalHeader titleCode="Selected items haven’t been imported"/>
            <CModalBody className="form-body">
                <p className="h5">You have selected one or more items that haven’t been imported yet. Would you like to import them before moving to the next step?</p>
            </CModalBody>
            <ModalFooter>
                <>{actions}</>
            </ModalFooter>
        </CModal>
    )
}

export default memo(DataLookupWarning)
