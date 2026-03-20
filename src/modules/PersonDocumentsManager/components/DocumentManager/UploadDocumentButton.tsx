import React, { useRef } from 'react';
import { CButton } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilCloudUpload } from '@coreui/icons';
import { PendingDocument, UploadStatus } from '../../types';
import { generateTempId, createPendingDocument } from '../../utils/documentHelpers';
import { useErrorAlert } from '../../../../hooks/useAlert';
import styles from '../../styles.module.css';
import {
    isSupportedImageUrl,
    validatePendingDocumentFileSize,
    validatePendingDocumentFileForCategory,
    createImagePreviewUrl,
} from "../../utils";

interface UploadDocumentButtonProps {
    disabled: boolean;
    mainCategory: number;
    patientId: string;
    selectedSubcategory: number;
    onDocumentsProcessed: (documents: PendingDocument[]) => void;
    accept?: string;
}

export function UploadDocumentButton({
    disabled,
    mainCategory,
    patientId,
    selectedSubcategory,
    onDocumentsProcessed,
    accept,
}: UploadDocumentButtonProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const showErrorAlert = useErrorAlert();

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || !selectedSubcategory) return;

        const fileArray = Array.from(files);

        try {
            // Process all files and create pending documents
            const newDocuments: PendingDocument[] = await Promise.all(
                fileArray.map(async (file, index) => {
                    const tempId = generateTempId(index);

                    let pendingDocument: PendingDocument;
                    if (isSupportedImageUrl(file.name)) {
                        // For image files, use createObjectURL for better performance
                        const photoUrl = createImagePreviewUrl(file);
                        pendingDocument = createPendingDocument(tempId, file, selectedSubcategory, mainCategory, patientId, photoUrl);
                    } else {
                        // For non-image files, use empty photoUrl
                        pendingDocument = createPendingDocument(tempId, file, selectedSubcategory, mainCategory, patientId);
                    }

                    // First validate file size
                    const fileSizeValidatedDocument = validatePendingDocumentFileSize(pendingDocument);
                    
                    // If file size validation passed, also validate category
                    if (fileSizeValidatedDocument.uploadStatus !== UploadStatus.ClientError) {
                        const categoryValidatedDocument = validatePendingDocumentFileForCategory(fileSizeValidatedDocument, mainCategory);
                        return categoryValidatedDocument;
                    }
                    
                    return fileSizeValidatedDocument;
                })
            );

            onDocumentsProcessed(newDocuments);
        } catch (error) {
            console.error('Error processing files:', error);
            showErrorAlert('Failed to process one or more files. Please try again.');
        } finally {
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <>
            <CButton
                color="primary"
                variant="outline"
                onClick={handleButtonClick}
                disabled={disabled}
                className={styles.compactButton}
            >
                <CIcon icon={cilCloudUpload} className="me-1" size="sm"/>
                Upload
            </CButton>
            <input
                ref={fileInputRef}
                type="file"
                multiple
                {...(accept && { accept })}
                onChange={handleFileUpload}
                style={{ display: 'none' }}
            />
        </>
    );
}
