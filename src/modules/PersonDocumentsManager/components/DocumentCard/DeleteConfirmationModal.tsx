import React from 'react';
import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CLoadingButton,
} from '@coreui/react-pro';

interface DeleteConfirmationModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    message: string;
    confirmButtonText?: string;
    cancelButtonText?: string;
    confirmButtonColor?: string;
    isLoading?: boolean;
}

export function DeleteConfirmationModal({
    visible,
    onClose,
    onConfirm,
    title = "Confirm Delete",
    message,
    confirmButtonText = "Delete",
    cancelButtonText = "Cancel",
    confirmButtonColor = "danger",
    isLoading = false,
}: DeleteConfirmationModalProps) {
    return (
        <CModal visible={visible} onClose={onClose}>
            <CModalHeader>
                <CModalTitle>{title}</CModalTitle>
            </CModalHeader>
            <CModalBody>
                {message}
            </CModalBody>
            <CModalFooter>
                <CButton
                    color="secondary"
                    onClick={onClose}
                    disabled={isLoading}
                >
                    {cancelButtonText}
                </CButton>
                <CLoadingButton
                    color={confirmButtonColor}
                    onClick={onConfirm}
                    loading={isLoading}
                    disabled={isLoading}
                >
                    {confirmButtonText}
                </CLoadingButton>
            </CModalFooter>
        </CModal>
    );
}