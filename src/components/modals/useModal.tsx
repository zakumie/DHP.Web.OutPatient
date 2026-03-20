import React, { useState } from "react";
import { ConfirmModal } from "./ConfirmModal";
import { DeleteModal, DeleteModalProps } from "./DeleteModal"; // Import DeleteModalProps
import { SuccessModal } from "./SuccessModal";
import { t } from "i18next";

// --- Settings Interfaces ---

export interface BaseDialogSettings {
    title: string;
    message: string | null;
}

export interface ConfirmDialogSettings extends BaseDialogSettings {
    confirmFunction: () => void;
    cancelLabel?: string;
    okLabel?: string;
    okClassName?: string;
}

export interface DeleteDialogSettings extends Omit<DeleteModalProps, 'visible' | 'handleVisible' | 'deleteTitle' | 'deleteText'>, BaseDialogSettings {
    cancelLabel?: string;
    okLabel?: string;
    okClassName?: string;
}


export interface SuccessDialogSettings extends BaseDialogSettings {
    success?: boolean;
}

type ModalOptions = ConfirmDialogSettings | DeleteDialogSettings | SuccessDialogSettings;
type ModalType = 'confirm' | 'delete' | 'success';


export const useModal = () => {
    const [visible, setVisible] = useState(false);
    const [options, setOptions] = useState<ModalOptions | null>(null);
    const [modalType, setModalType] = useState<ModalType | null>(null);

    const showModal = <T extends ModalOptions>(type: ModalType, opts: T) => {
        setOptions(opts);
        setModalType(type);
        setVisible(true);
    };

    const handleClose = () => {
        setVisible(false);
        setTimeout(() => {
            setOptions(null);
            setModalType(null);
        }, 300);
    };

    const handleConfirmAction = () => {
        if (modalType === 'confirm' && options && 'confirmFunction' in options) {
            options.confirmFunction();
        }
        handleClose();
    };

    const ModalComponent = () => {
        if (!visible || !options || !modalType) return null;

        switch(modalType) {
            case 'confirm': {
                const confirmOptions = options as ConfirmDialogSettings;
                return (
                    <ConfirmModal
                        confirmFunction={handleConfirmAction}
                        confirmTitle={confirmOptions.title}
                        confirmMessage={confirmOptions.message}
                        handleVisible={setVisible}
                        visible={visible}
                        cancelLabel={confirmOptions.cancelLabel ?? t('global.buttons.text.close')}
                        okLabel={confirmOptions.okLabel ?? t('global.buttons.text.yes')}
                        okClassName={confirmOptions.okClassName}
                    />
                );
            }
            case 'delete': {
                const deleteOptions = options as DeleteDialogSettings;
                return (
                    <DeleteModal
                        deleteFunction={deleteOptions.deleteFunction}
                        notificationMessage={deleteOptions.notificationMessage}
                        itemToDelete={deleteOptions.itemToDelete}
                        callback={async () => {
                            await deleteOptions.callback();
                        }}
                        deleteTitle={deleteOptions.title}
                        deleteText={deleteOptions.message ?? ''}
                        reasonRefType={deleteOptions.reasonRefType}
                        functionId={deleteOptions.functionId}
                        visible={visible}
                        handleVisible={setVisible}
                    />
                );
            }
            case 'success': {
                const successOptions = options as SuccessDialogSettings;
                return (
                    <SuccessModal
                        title={successOptions.title}
                        message={successOptions.message}
                        visible={visible}
                        onClose={handleClose} // SuccessModal uses onClose
                        success={successOptions.success ?? true} // Default to true, allow override
                    />
                );
            }
            default:
                return null;
        }
    };

    return {
        showModal,
        ModalComponent,
        showConfirmModal: (opts: ConfirmDialogSettings) => showModal('confirm', opts),
        showDeleteModal: (opts: DeleteDialogSettings) => showModal('delete', opts),
        showSuccessModal: (opts: SuccessDialogSettings) => showModal('success', opts),
    };
};