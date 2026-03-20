import React, { useState } from 'react';
import { CButton } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilCamera } from '@coreui/icons';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { TakeImagesModal } from '../TakeImagesModal';
import { PendingDocument, UploadStatus } from '../../types';
import { findMainCategoryForSubcategory } from '../../utils/findMainCategoryForSubcategory';
import { convertDataURLToFile } from '../../utils/file/convertDataURLToFile';
import { generateTempId, createPendingDocument } from '../../utils/documentHelpers';
import { useErrorAlert } from '../../../../hooks/useAlert';
import styles from '../../styles.module.css';
import { validatePendingDocumentFileSize, validatePendingDocumentFileForCategory, createImagePreviewUrl } from "../../utils";

interface TakeImagesButtonProps {
    disabled: boolean;
    maxImages?: number;
    categories: Option[];
    patientId: string;
    selectedSubcategory: number;
    onDocumentsProcessed: (documents: PendingDocument[]) => void;
}

export function TakeImagesButton({
    disabled,
    maxImages = 3,
    categories,
    patientId,
    selectedSubcategory,
    onDocumentsProcessed,
}: TakeImagesButtonProps) {
    const [showTakeImagesModal, setShowTakeImagesModal] = useState(false);
    const showErrorAlert = useErrorAlert();

    const handleButtonClick = () => {
        setShowTakeImagesModal(true);
    };

    const handleImagesCapture = (images: string[]) => {
        setShowTakeImagesModal(false);
        
        if (!selectedSubcategory) {
            return;
        }

        const documentCategoryRefId = selectedSubcategory;
        const mainCategory = findMainCategoryForSubcategory(categories, documentCategoryRefId);

        try {
            const newDocuments: PendingDocument[] = images.map((imageUrl, index) => {
                const fileName = `captured_image_${Date.now()}_${index}.jpg`;
                const file = convertDataURLToFile(imageUrl, fileName);
                const tempId = generateTempId(index);

                // Use object URL for better performance instead of data URL
                const previewUrl = createImagePreviewUrl(file);
                const pendingDocument = createPendingDocument(tempId, file, documentCategoryRefId, mainCategory, patientId, previewUrl);

                // First validate file size
                const fileSizeValidatedDocument = validatePendingDocumentFileSize(pendingDocument);
                
                // If file size validation passed, also validate category
                if (fileSizeValidatedDocument.uploadStatus !== UploadStatus.ClientError) {
                    const categoryValidatedDocument = validatePendingDocumentFileForCategory(fileSizeValidatedDocument, mainCategory);
                    return categoryValidatedDocument;
                }
                
                return fileSizeValidatedDocument;
            });

            // Return the new documents through callback
            onDocumentsProcessed(newDocuments);
        } catch (error) {
            console.error('Error processing captured images:', error);
            showErrorAlert('Failed to process captured images. Please try again.');
        }
    };

    const handleCancel = () => {
        setShowTakeImagesModal(false);
    };

    return (
        <>
            <CButton
                color="success"
                variant="outline"
                onClick={handleButtonClick}
                disabled={disabled}
                className={styles.compactButton}
            >
                <CIcon icon={cilCamera} className="me-1" size="sm"/>
                Take Images
            </CButton>
            {showTakeImagesModal && (
                <TakeImagesModal
                    visible={showTakeImagesModal}
                    maxImages={maxImages}
                    onImagesCapture={handleImagesCapture}
                    onCancel={handleCancel}
                />
            )}
        </>
    );
}
