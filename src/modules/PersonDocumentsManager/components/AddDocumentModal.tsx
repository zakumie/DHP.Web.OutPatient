import React, { useEffect } from 'react';
import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CLoadingButton,
} from '@coreui/react-pro';
import { DocumentManager } from './DocumentManager/DocumentManager';
import { useDocumentManager } from '../hooks/useDocumentManager';
import { PersonDocument } from '../../../services/PersonDocumentService';
import styles from '../styles.module.css';

interface AddDocumentModalProps {
    visible: boolean;
    patientId: string;
    onSave: (savedDocuments: PersonDocument[]) => void;
    onCancel: () => void;
    defaultMainCategory?: number;
    disableMainCategory?: boolean;
    defaultSubCategory?: number;
    disableSubCategory?: boolean;
    showAttachFromDocumentManager?: boolean;
}

export function AddDocumentModal({
    visible,
    patientId,
    onSave,
    onCancel,
    defaultMainCategory,
    disableMainCategory = false,
    defaultSubCategory,
    disableSubCategory = false,
    showAttachFromDocumentManager = false,
}: AddDocumentModalProps) {
    const {
        state,
        actions,
        derived,
        categories,
        isCategoriesLoading,
        isLoading,
        cancelUpload,
        cancelAllUploads,
    } = useDocumentManager(
        {
            patientId,
            defaultMainCategory,
            defaultSubCategory,
            disableMainCategory,
            disableSubCategory,
            showAttachFromDocumentManager,
        },
        onSave
    );

    // Modal just opened - reset
    useEffect(() => {
        if (visible) {
            actions.handleReset();
        }
    }, [visible]); // Only depend on visible, not actions

    // Cleanup when modal closes
    useEffect(() => {
        return () => {
            if (!visible) {
                cancelAllUploads();
            }
        };
    }, [visible, cancelAllUploads]);

    const handleCancel = () => {
        cancelAllUploads();
        onCancel();
    };

    return (
        <CModal visible={visible} onClose={handleCancel} size="xl" backdrop="static">
            <CModalHeader>
                <CModalTitle>Add New Documents</CModalTitle>
            </CModalHeader>
            <CModalBody className={styles.modalBody}>
                <DocumentManager
                    patientId={patientId}
                    defaultMainCategory={defaultMainCategory}
                    defaultSubCategory={defaultSubCategory}
                    disableMainCategory={disableMainCategory}
                    disableSubCategory={disableSubCategory}
                    showAttachFromDocumentManager={showAttachFromDocumentManager}
                    title=""
                    className={styles.documentManagerInModal}
                    state={state}
                    actions={actions}
                    derived={derived}
                    categories={categories}
                    isCategoriesLoading={isCategoriesLoading}
                    cancelUpload={cancelUpload}
                />
            </CModalBody>
            <CModalFooter>
                {derived.hasFailedUploads && (
                    <div className="ms-2">
                        <small className="text-danger">
                            Some uploads failed. Please check the errors above.
                        </small>
                    </div>
                )}
                <CButton color="secondary" onClick={handleCancel}>
                    Cancel
                </CButton>
                <CLoadingButton
                    color="primary"
                    onClick={actions.handleSave}
                    disabled={!derived.canSaveDocuments}
                    loading={isLoading}
                >
                    {derived.hasFailedUploads ? 'Retry Failed Uploads' : 'Save Documents'} ({derived.totalDocumentCount})
                </CLoadingButton>
            </CModalFooter>
        </CModal>
    );
}
