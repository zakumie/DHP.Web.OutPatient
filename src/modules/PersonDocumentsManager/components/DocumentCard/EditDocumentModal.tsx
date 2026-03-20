import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CRow,
    CCol,
    CFormSelect,
    CFormTextarea,
    CMultiSelect,
    CLoadingButton,
} from '@coreui/react-pro';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import CIcon from '@coreui/icons-react';
import { cilCamera, cilFolder } from '@coreui/icons';
import { NO_CATEGORY_SELECTED } from '../../types';
import { getSubcategoryOptions } from '../../utils/getSubcategoryOptions';
import { convertDataURLToFile } from '../../utils/file/convertDataURLToFile';
import { findMainCategoryForSubcategory } from '../../utils/findMainCategoryForSubcategory';
import { getDocumentImage } from '../../utils/getDocumentImage';
import { isNativelySupportedImageFile, isNativelySupportedImageUrl, validateFileForCategory, validateFileExtensionForCategory, validateFileSize } from "../../utils";
import { getFileExtension } from "../../utils/file/getFileExtension";
import { DocumentIcon } from '../DocumentManager/DocumentIcon';
import { useErrorAlert } from '../../../../hooks/useAlert';
import { PersonDocument } from "../../../../services/PersonDocumentService";
import { LazyImage } from '../../../../components/image/LazyImage/LazyImage';
import { TakeImagesModal } from '../TakeImagesModal';
import { useUpdateDocument } from '../../hooks/useUpdateDocument';
import { useAcceptedFileTypes } from '../../hooks/useAcceptedFileTypes';
import { PrintDocumentButton } from './ActionButtons/PrintDocumentButton';
import { getErrorMessage } from '../../../../utils/errorUtils';
import styles from '../../styles.module.css';

interface EditDocumentModalProps {
    visible: boolean;
    document: PersonDocument;
    categories: Option[];
    patientId: string;
    onSave: () => void;
    onCancel: () => void;
}

export function EditDocumentModal({
    visible,
    document,
    categories,
    patientId,
    onSave,
    onCancel,
}: EditDocumentModalProps) {
    const [editedDocument, setEditedDocument] = useState<PersonDocument>(document);
    const [selectedMainCategory, setSelectedMainCategory] = useState<number>(NO_CATEGORY_SELECTED);
    const [selectedSubcategory, setSelectedSubcategory] = useState<number>(NO_CATEGORY_SELECTED);
    const [newImageFile, setNewImageFile] = useState<File | null>(null);
    const [newImagePreview, setNewImagePreview] = useState<string>('');
    const [fileValidationError, setFileValidationError] = useState<string | undefined>();

    const [showTakeImagesModal, setShowTakeImagesModal] = useState(false);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const showErrorAlert = useErrorAlert();
    const { updateDocument, isLoading } = useUpdateDocument();
    const subcategoryOptions = getSubcategoryOptions(categories, selectedMainCategory, selectedSubcategory);

    const currentImageUrl = useMemo(() => 
        newImagePreview || getDocumentImage(
            editedDocument.id, 
            editedDocument.documentUrl, 
            true,
        ), [newImagePreview, editedDocument.id, editedDocument.documentUrl]
    );

    const isOriginalImageNativelySupported = useMemo(() => 
        isNativelySupportedImageUrl(editedDocument.documentUrl || ''), 
        [editedDocument.documentUrl]
    );

    const documentFileName = useMemo(() => 
        editedDocument.documentUrl?.split('/').pop() || 'document', 
        [editedDocument.documentUrl]
    );

    const documentAlt = useMemo(() => 
        editedDocument.description || 'Document preview', 
        [editedDocument.description]
    );

    const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
        console.error('Image load error:', e);
        console.log('Image src:', (e.target as HTMLImageElement).src);
    }, []);

    const renderLoadingState = useCallback(() => (
        <div 
            className={`d-flex align-items-center justify-content-center ${styles.documentPreviewLoading}`}
        >
            Loading image preview...
        </div>
    ), []);

    const renderNewFilePreview = useCallback(() => {
        if (!newImageFile) return null;

        const isNewFileNativelySupported = isNativelySupportedImageFile(newImageFile);
        
        if (isNewFileNativelySupported) {
            return newImagePreview ? (
                <img
                    src={newImagePreview}
                    alt={documentAlt}
                    className={styles.documentPreviewImage}
                    onError={handleImageError}
                />
            ) : renderLoadingState();
        }

        return (
            <DocumentIcon
                fileName={newImageFile.name}
                fileType={newImageFile.type}
            />
        );
    }, [newImageFile, newImagePreview, documentAlt, handleImageError, renderLoadingState]);

    const renderOriginalDocumentPreview = useCallback(() => {
        if (isOriginalImageNativelySupported && currentImageUrl) {
            return (
                <LazyImage
                    src={currentImageUrl}
                    alt={documentAlt}
                    style={{ borderRadius: '8px' }}
                />
            );
        }

        return (
            <DocumentIcon
                fileName={documentFileName}
                fileType={editedDocument.documentMimeType || ''}
            />
        );
    }, [isOriginalImageNativelySupported, currentImageUrl, documentAlt, documentFileName, editedDocument.documentMimeType]);

    const renderDocumentPreview = useCallback(() => {
        return newImageFile ? renderNewFilePreview() : renderOriginalDocumentPreview();
    }, [newImageFile, renderNewFilePreview, renderOriginalDocumentPreview]);

    const acceptedFileTypes = useAcceptedFileTypes(selectedMainCategory);

    // Initialize state when modal opens or document changes
    useEffect(() => {
        if (visible) {
            // Reset to document state when modal opens
            setEditedDocument(document);
            setNewImageFile(null);
            setNewImagePreview('');
            setShowTakeImagesModal(false);
            setFileValidationError(undefined);

            const docCategoryId = document.documentCategoryRefId;
            const mainCategoryId = findMainCategoryForSubcategory(categories, docCategoryId);
            
            setSelectedMainCategory(mainCategoryId);
            setSelectedSubcategory(docCategoryId);

            if (document.documentUrl) {
                const fileExt = getFileExtension(document.documentUrl);
                const validationError = validateFileExtensionForCategory(fileExt, mainCategoryId);
                setFileValidationError(validationError);
            }
        }
    }, [visible, document, categories]);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setNewImageFile(file);
        
        // Validate file size first
        const fileSizeError = validateFileSize(file);
        if (fileSizeError) {
            setFileValidationError(fileSizeError);
        } else {
            // Validate file for current category
            const categoryValidationError = validateFileForCategory(file, selectedMainCategory);
            setFileValidationError(categoryValidationError);
        }
        
        // Only create preview for natively supported image files
        if (isNativelySupportedImageFile(file)) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result;
                if (result && typeof result === 'string') {
                    setNewImagePreview(result);
                }
            };
            reader.onerror = (e) => {
                console.error('FileReader error:', e);
                setNewImagePreview('');
            };
            reader.readAsDataURL(file);
        } else {
            // Clear preview for non-natively supported images and non-image files
            setNewImagePreview('');
        }

        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleTakeImage = () => {
        setShowTakeImagesModal(true);
    };

    const handleImagesCapture = (images: string[]) => {
        if (images.length > 0) {
            const imageUrl = images[0]; // Only take the first image for edit
            setNewImagePreview(imageUrl);
            const fileName = `captured_image_${Date.now()}.jpg`;
            const file = convertDataURLToFile(imageUrl, fileName);
            setNewImageFile(file);
            
            // Validate file size for captured image
            const fileSizeError = validateFileSize(file);
            if (fileSizeError) {
                setFileValidationError(fileSizeError);
            } else {
                // Clear any previous validation errors
                setFileValidationError(undefined);
            }
        }
        setShowTakeImagesModal(false);
    };

    const handleCancelTakeImages = () => {
        setShowTakeImagesModal(false);
    };

    const validateDocument = (): { isValid: boolean; errorMessage?: string } => {
        if (!editedDocument.description || editedDocument.description.trim() === '') {
            return { isValid: false, errorMessage: 'Description is required.' };
        }

        if (!editedDocument.documentCategoryRefId || editedDocument.documentCategoryRefId === NO_CATEGORY_SELECTED) {
            return { isValid: false, errorMessage: 'Please select a valid subcategory.' };
        }

        if (fileValidationError) {
            return { isValid: false, errorMessage: fileValidationError };
        }

        // If there's a new file, validate it for the selected category
        if (newImageFile) {
            const validationError = validateFileForCategory(newImageFile, selectedMainCategory);
            if (validationError) {
                return { isValid: false, errorMessage: validationError };
            }
        }

        return { isValid: true };
    };

    const handleSave = async () => {
        const validation = validateDocument();
        
        if (!validation.isValid) {
            if (validation.errorMessage) {
                showErrorAlert(validation.errorMessage);
            }
            return;
        }

        try {
            const finalDocument = {
                ...editedDocument,
            };
            await updateDocument(patientId, finalDocument, newImageFile || undefined);
            onSave();
        } catch (error: any) {
            console.error('Error saving document:', error);
            const errorMessage = getErrorMessage(error, 'Failed to save document changes. Please try again.');
            showErrorAlert(errorMessage);
        }
    };

    const handleMainCategoryChange = (categoryId: string) => {
        const newMainCategory = parseInt(categoryId);
        setSelectedMainCategory(newMainCategory);
        setSelectedSubcategory(NO_CATEGORY_SELECTED);
        
        // Clear document category when main category changes
        // This ensures we don't have an invalid subcategory selected
        setEditedDocument(prev => ({
            ...prev,
            documentCategoryRefId: NO_CATEGORY_SELECTED
        }));

        if (newImageFile) {
            // Check file size first
            const fileSizeError = validateFileSize(newImageFile);
            if (fileSizeError) {
                setFileValidationError(fileSizeError);
            } else {
                // Then check category validation
                const categoryValidationError = validateFileForCategory(newImageFile, newMainCategory);
                setFileValidationError(categoryValidationError);
            }
        } else if (editedDocument.documentUrl) {
            const fileExt = getFileExtension(editedDocument.documentUrl);
            const validationError = validateFileExtensionForCategory(fileExt, newMainCategory);
            setFileValidationError(validationError);
        } else {
            // Clear validation error if no file
            setFileValidationError(undefined);
        }
        
        // Don't update the edited document category yet, wait for subcategory selection
    };

    const handleSubcategoryChange = (selected: Option[]) => {
        const selectedOption = selected.length > 0 ? selected[0] : null;
        const subcategoryId = selectedOption ? parseInt(selectedOption.value.toString()) : NO_CATEGORY_SELECTED;
        setSelectedSubcategory(subcategoryId);
        
        if (subcategoryId !== NO_CATEGORY_SELECTED) {
            setEditedDocument(prev => ({
                ...prev,
                documentCategoryRefId: subcategoryId
            }));
        }
    };

    const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        setEditedDocument(prev => ({
            ...prev,
            description: event.target.value
        }));
    };

    return (
        <>
            <CModal
                visible={visible}
                onClose={onCancel}
                size="lg"
                backdrop="static"
                className="edit-document-modal"
            >
            <CModalHeader>
                <CModalTitle>Edit Document</CModalTitle>
            </CModalHeader>
            <CModalBody className="p-0">
                <div className="p-4 shadow-sm" style={{ backgroundColor: '#fff' }}>
                    {/* Large Image Preview */}
                    <div className="mb-4">
                        <div 
                            className="d-flex align-items-center justify-content-center"
                            style={{ 
                                width: 'auto',
                                height: '400px',
                                margin: '0 auto',
                                backgroundColor: 'transparent',
                                overflow: 'hidden'
                            }}
                        >
                            {renderDocumentPreview()}
                        </div>
                    </div>
                    {/* Action Buttons - Horizontal Layout */}
                    <CRow className="mb-4">
                        <CCol className="d-flex justify-content-between">
                            <div className="d-flex gap-2">
                                <CButton
                                    color="primary"
                                    variant="outline"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <CIcon icon={cilFolder} className="me-2" />
                                    Replace Document
                                </CButton>
                                <CButton
                                    color="success"
                                    variant="outline"
                                    onClick={handleTakeImage}
                                >
                                    <CIcon icon={cilCamera} className="me-2" />
                                    Take Image
                                </CButton>
                            </div>
                            <PrintDocumentButton
                                personDocument={editedDocument}
                                renderAs="button"
                                size="sm"
                                variant="outline"
                                color="info"
                                title="Print current document"
                            />
                            <input
                                ref={fileInputRef}
                                type="file"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                                accept={acceptedFileTypes}
                            />
                        </CCol>
                    </CRow>

                    {/* File Validation Error */}
                    {fileValidationError && (
                        <CRow className="mb-3">
                            <CCol md={12}>
                                <div className="alert alert-danger" role="alert">
                                    {fileValidationError}
                                </div>
                            </CCol>
                        </CRow>
                    )}

                    {/* Category Selection - Horizontal Layout */}
                    <CRow className="mb-3">
                        <CCol md={6}>
                            <label className="form-label">Main Category</label>
                            <CFormSelect
                                value={selectedMainCategory}
                                onChange={(e) => handleMainCategoryChange(e.target.value)}
                                options={[
                                    { label: 'Select Main Category', value: NO_CATEGORY_SELECTED.toString() },
                                    ...categories.map(cat => ({ label: cat.text, value: cat.value.toString() })),
                                ]}
                            />
                        </CCol>
                        <CCol md={6}>
                            <label className="form-label">Subcategory</label>
                            <CMultiSelect
                                options={subcategoryOptions.map(opt => ({
                                    ...opt,
                                    selected: opt.value.toString() === selectedSubcategory.toString(),
                                }))}
                                key={`${selectedMainCategory}-${selectedSubcategory}`}
                                optionsStyle='text'
                                optionsMaxHeight={300}
                                onChange={handleSubcategoryChange}
                                placeholder="Select Subcategory"
                                multiple={false}
                                search={true}
                                disabled={!selectedMainCategory || selectedMainCategory === NO_CATEGORY_SELECTED}
                                selectionType="text"
                            />
                        </CCol>
                    </CRow>

                    {/* Description */}
                    <CRow className="mb-3">
                        <CCol md={12}>
                            <label className="form-label">Description *</label>
                            <CFormTextarea
                                value={editedDocument.description || ''}
                                onChange={handleDescriptionChange}
                                placeholder="Enter description..."
                                rows={4}
                                required
                                invalid={!editedDocument.description || editedDocument.description.trim() === ''}
                            />
                        </CCol>
                    </CRow>
                </div>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={onCancel}>
                    Cancel
                </CButton>
                <CLoadingButton 
                    color="primary" 
                    onClick={handleSave}
                    disabled={!editedDocument.documentCategoryRefId || !editedDocument.description || editedDocument.description.trim() === '' || isLoading || !!fileValidationError}
                    loading={isLoading}
                >
                    Save Changes
                </CLoadingButton>
            </CModalFooter>
            </CModal>

            {/* Take Images Modal - positioned on top */}
            {showTakeImagesModal && (
                <TakeImagesModal
                    visible={showTakeImagesModal}
                    maxImages={1}
                    onImagesCapture={handleImagesCapture}
                    onCancel={handleCancelTakeImages}
                />
            )}
        </>
    );
}