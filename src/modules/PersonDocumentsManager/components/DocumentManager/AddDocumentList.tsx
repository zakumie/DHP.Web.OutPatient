import { useState, useEffect, useCallback } from 'react';
import {
    CButton,
    CRow,
    CCol,
    CFormSelect,
    CTable,
    CTableHead,
    CTableRow,
    CTableHeaderCell,
    CTableBody,
    CTableDataCell,
    CLoadingButton,
    CMultiSelect,
    CFormSwitch,
    CSpinner,
    CContainer,
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash } from '@coreui/icons';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { ALL_CATEGORIES, NO_CATEGORY_SELECTED, PendingDocument, UploadStatus } from '../../types';
import { getSubcategoryOptions } from '../../utils/getSubcategoryOptions';
import { getCategoryNameByRefId } from '../../utils/getCategoryNameByRefId';
import { getDocumentImage } from '../../utils/getDocumentImage';
import { isDocumentImage, validateFileForCategory, revokeImagePreviewUrl } from '../../utils';
import { DocumentIcon } from './DocumentIcon';
import { useErrorAlert } from '../../../../hooks/useAlert';
import { DocumentTableRow } from './DocumentTableRow';
import { useSaveDocuments } from '../../hooks/useSaveDocuments';
import { UploadDocumentButton } from './UploadDocumentButton';
import { TakeImagesButton } from './TakeImagesButton';
import { AttachFromDocumentManagerButton } from './AttachFromDocumentManagerButton';
import { PersonDocument } from '../../../../services/PersonDocumentService';
import { useDocumentsCategories } from '../../hooks/useDocumentsCategories';
import { useAcceptedFileTypes } from '../../hooks/useAcceptedFileTypes';
import { LazyImage } from '../../../../components/image/LazyImage/LazyImage';
import { SUPPORTED_IMAGE_EXTENSIONS } from '../../constants';
import configData from '../../../../config.json';

interface AddDocumentListProps {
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

export function AddDocumentList({
    visible,
    patientId,
    onSave,
    onCancel,
    defaultMainCategory,
    disableMainCategory = false,
    defaultSubCategory,
    disableSubCategory = false,
    showAttachFromDocumentManager = false,
}: AddDocumentListProps) {
    const [selectedMainCategory, setSelectedMainCategory] = useState<number>(defaultMainCategory ?? NO_CATEGORY_SELECTED);
    const [selectedSubcategory, setSelectedSubcategory] = useState<number>(defaultSubCategory ?? NO_CATEGORY_SELECTED);
    const [pendingDocuments, setPendingDocuments] = useState<PendingDocument[]>([]);
    const [editAllEnabled, setEditAllEnabled] = useState<boolean>(false);
    const [attachedDocuments, setAttachedDocuments] = useState<PersonDocument[]>([]);
    const [successfullyUploadedDocuments, setSuccessfullyUploadedDocuments] = useState<PersonDocument[]>([]);
    const showErrorAlert = useErrorAlert();
    const { saveDocuments, isLoading, cancelUpload, cancelAllUploads } = useSaveDocuments();
    const { categories, isLoading: isCategoriesLoading } = useDocumentsCategories();

    const canUploadOrTakeImages = selectedMainCategory && selectedMainCategory !== NO_CATEGORY_SELECTED && selectedSubcategory && selectedSubcategory !== NO_CATEGORY_SELECTED;
    
    const hasInvalidDocuments = pendingDocuments.some(doc => {
        // Skip validation for successfully uploaded documents as they're already saved
        if (doc.uploadStatus === UploadStatus.Success) {
            return false;
        }

        const hasEmptyDescription = !doc.description || doc.description.trim() === '';
        const hasClientError = doc.uploadStatus === UploadStatus.ClientError; // Only client errors are non-retryable
        
        if (editAllEnabled) {
            // When edit all is enabled, check individual document selections and description
            return !doc.documentCategoryRefId || !doc.selectedMainCategory || hasEmptyDescription || hasClientError;
        } else {
            // When edit all is disabled, use the global selections and check description
            return !selectedMainCategory || selectedMainCategory === NO_CATEGORY_SELECTED ||
                !selectedSubcategory || selectedSubcategory === NO_CATEGORY_SELECTED ||
                hasEmptyDescription || hasClientError;
        }
    });

    const hasUploadingDocuments = pendingDocuments.some(doc => doc.uploadStatus === UploadStatus.Uploading);
    const hasFailedUploads = pendingDocuments.some(doc => doc.uploadStatus === UploadStatus.ServerError);
    const canSaveDocuments = (pendingDocuments.length > 0 || attachedDocuments.length > 0 || successfullyUploadedDocuments.length > 0) && 
                           !isLoading && 
                           !hasInvalidDocuments && 
                           !hasUploadingDocuments;
    const subcategoryOptions = getSubcategoryOptions(categories, selectedMainCategory, selectedSubcategory);
    const acceptedFileTypes = useAcceptedFileTypes(selectedMainCategory);

    // Reset state when modal is closed/opened
    useEffect(() => {
        if (visible) {
            // Reset to initial state when modal opens
            setSelectedMainCategory(defaultMainCategory ?? NO_CATEGORY_SELECTED);
            setSelectedSubcategory(defaultSubCategory ?? NO_CATEGORY_SELECTED);
            setPendingDocuments([]);
            setEditAllEnabled(false);
            setAttachedDocuments([]);
            setSuccessfullyUploadedDocuments([]);
        } else {
            // Clean up object URLs when modal is closed
            setPendingDocuments(prev => {
                prev.forEach(doc => {
                    if (doc.photoUrl) {
                        revokeImagePreviewUrl(doc.photoUrl);
                    }
                });
                return [];
            });
        }
    }, [visible, defaultMainCategory]);

    // Cleanup function to cancel all uploads when component unmounts or modal closes
    useEffect(() => {
        return () => {
            if (!visible) {
                cancelAllUploads();
                // Clean up any remaining object URLs
                pendingDocuments.forEach(doc => {
                    if (doc.photoUrl) {
                        revokeImagePreviewUrl(doc.photoUrl);
                    }
                });
            }
        };
    }, [visible, cancelAllUploads, pendingDocuments]);

    const handleMainCategoryChange = (newMainCategory: number) => {
        setSelectedMainCategory(newMainCategory);
        setSelectedSubcategory(defaultSubCategory ?? NO_CATEGORY_SELECTED);
        
        if (!editAllEnabled) {
            setPendingDocuments(prev => prev.map(doc => {
                if (doc.uploadStatus === UploadStatus.Success) {
                    return doc;
                }
                
                // Validate file for new category
                const validationError = validateFileForCategory(doc.file || null, newMainCategory);
                
                return {
                    ...doc,
                    selectedMainCategory: newMainCategory,
                    documentCategoryRefId: NO_CATEGORY_SELECTED,
                    uploadStatus: validationError ? UploadStatus.ClientError : UploadStatus.Idle,
                    uploadError: validationError
                };
            }));
        }
    };

    const handleSubcategoryChange = (selected: Option[]) => {
        // Only allow single selection - take the first selected option
        const selectedOption = selected.length > 0 ? selected[0] : null;
        const newSubcategory = selectedOption ? parseInt(selectedOption.value.toString()) : NO_CATEGORY_SELECTED;
        setSelectedSubcategory(newSubcategory);
        
        if (!editAllEnabled) {
            setPendingDocuments(prev => prev.map(doc => {
                if (doc.uploadStatus === UploadStatus.Success) {
                    return doc;
                }
                
                // Clear validation errors when subcategory is selected (category is already validated)
                return {
                    ...doc,
                    documentCategoryRefId: newSubcategory,
                    uploadStatus: (doc.uploadStatus === UploadStatus.ClientError || doc.uploadStatus === UploadStatus.ServerError) && !doc.uploadError ? UploadStatus.Idle : doc.uploadStatus
                };
            }));
        }
    };

    const handleDocumentsProcessed = (newDocuments: PendingDocument[]) => {
        // Documents are already validated (file size and category) in the button components
        setPendingDocuments(prev => [...prev, ...newDocuments]);
    };

    const handleDeleteDocument = (docId: string) => {
        // Cancel upload if it's in progress
        cancelUpload(docId);
        
        // Clean up object URL before removing document
        const docToDelete = pendingDocuments.find(doc => doc.id === docId);
        if (docToDelete && docToDelete.photoUrl) {
            revokeImagePreviewUrl(docToDelete.photoUrl);
        }
        
        setPendingDocuments(prev => prev.filter(doc => doc.id !== docId));
    };

    const handleDocumentUpdate = useCallback((docId: string, updates: Partial<PendingDocument>) => {
        setPendingDocuments(prev => prev.map(doc =>
            doc.id === docId ? { ...doc, ...updates } : doc
        ));
    }, []);

    const handleDocumentRowCategoryChange = (docId: string, mainCategoryId: string) => {
        // Reset the subcategory when main category changes
        const newMainCategory = parseInt(mainCategoryId);
        setPendingDocuments(prev => prev.map(doc => {
            if (doc.id !== docId) {
                return doc;
            }
            
            // Validate file for new category
            const validationError = validateFileForCategory(doc.file || null, newMainCategory);
            
            return {
                ...doc,
                selectedMainCategory: newMainCategory,
                documentCategoryRefId: NO_CATEGORY_SELECTED,
                uploadStatus: validationError ? UploadStatus.ClientError : UploadStatus.Idle,
                uploadError: validationError
            };
        }));
    };

    const handleDocumentRowSubcategoryChange = (docId: string, selected: Option[]) => {
        const selectedOption = selected.length > 0 ? selected[0] : null;
        if (selectedOption) {
            setPendingDocuments(prev => prev.map(doc => {
                if (doc.id === docId) {
                    return {
                        ...doc,
                        documentCategoryRefId: parseInt(selectedOption.value.toString()),
                        // Clear validation errors when subcategory is selected (category is already validated)
                        uploadStatus: (doc.uploadStatus === UploadStatus.ClientError || doc.uploadStatus === UploadStatus.ServerError) && !doc.uploadError ? UploadStatus.Idle : doc.uploadStatus
                    };
                }
                return doc;
            }));
        }
    };

    const handleDocumentDescriptionChange = (docId: string, description: string) => {
        setPendingDocuments(prev => prev.map(doc =>
            doc.id === docId
                ? {
                    ...doc,
                    description: description
                }
                : doc
        ));
    };

    const handleEditAllToggle = (isEnabled: boolean) => {
        setEditAllEnabled(isEnabled);

        if (selectedMainCategory !== NO_CATEGORY_SELECTED && selectedSubcategory !== NO_CATEGORY_SELECTED) {
            setPendingDocuments(prev => prev.map(doc => ({
                ...doc,
                selectedMainCategory,
                documentCategoryRefId: selectedSubcategory,
            })));
        }
    };

    const handleDocumentsAttached = (documents: PersonDocument[]) => {
        setAttachedDocuments(prev => [...prev, ...documents]);
    };

    const handleRemoveAttachedDocument = (documentId: string) => {
        setAttachedDocuments(prev => prev.filter(doc => doc.id !== documentId));
    };

    const validateDocuments = (): { isValid: boolean; errorMessage?: string } => {
        // Filter out successfully uploaded documents for validation as they're already saved
        const documentsToValidate = pendingDocuments.filter(doc => doc.uploadStatus !== UploadStatus.Success);
        
        if (documentsToValidate.length === 0 && attachedDocuments.length === 0 && successfullyUploadedDocuments.length === 0) {
            return { isValid: false, errorMessage: 'No documents to save.' };
        }

        if (hasUploadingDocuments) {
            return { isValid: false, errorMessage: 'Please wait for all uploads to complete.' };
        }

        // Check for client validation errors (non-retryable)
        const hasClientErrorDocuments = documentsToValidate.some(doc => doc.uploadStatus === UploadStatus.ClientError);
        if (hasClientErrorDocuments) {
            return {
                isValid: false,
                errorMessage: 'Some files have validation errors. Please fix the errors or remove the problematic files before saving.'
            };
        }

        if (editAllEnabled) {
            // When Edit All is enabled, validate individual document selections for non-uploaded documents
            const hasInvalidNonUploadedDocuments = documentsToValidate.some(doc => 
                !doc.documentCategoryRefId || !doc.selectedMainCategory || !doc.description || doc.description.trim() === ''
            );
            if (hasInvalidNonUploadedDocuments) {
                return {
                    isValid: false,
                    errorMessage: 'Please select category and subcategory and provide a description for all documents before saving.'
                };
            }
        } else {
            // When Edit All is disabled, validate global selections for new documents only
            if (documentsToValidate.length > 0 && (!selectedMainCategory || selectedMainCategory === NO_CATEGORY_SELECTED ||
                !selectedSubcategory || selectedSubcategory === NO_CATEGORY_SELECTED)) {
                return { isValid: false, errorMessage: 'Please select category and subcategory before saving.' };
            }
            
            // Also validate that all documents have descriptions
            const hasDocumentsWithoutDescription = documentsToValidate.some(doc => !doc.description || doc.description.trim() === '');
            if (hasDocumentsWithoutDescription) {
                return { isValid: false, errorMessage: 'Please provide a description for all documents before saving.' };
            }
        }

        return { isValid: true };
    };

    const handleSave = async () => {
        const validation = validateDocuments();

        if (!validation.isValid) {
            if (validation.errorMessage) {
                showErrorAlert(validation.errorMessage);
            }
            return;
        }

        try {
            let savedDocuments: PersonDocument[] = [];
            let failedUploads: any[] = [];
            
            // Filter out documents that have already been successfully uploaded
            const documentsToUpload = pendingDocuments.filter(doc => doc.uploadStatus !== UploadStatus.Success);
            
            // Only save new documents to the server (excluding already uploaded ones)
            if (documentsToUpload.length > 0) {
                const result = await saveDocuments(patientId, documentsToUpload, handleDocumentUpdate);
                savedDocuments = result.savedDocuments;
                failedUploads = result.failedDocuments;
                
                // Add newly uploaded documents to our persistent collection
                setSuccessfullyUploadedDocuments(prev => [...prev, ...savedDocuments]);
            }
            
            // Check if there were any upload failures
            if (failedUploads.length > 0) {
                // Don't close modal if there are failed uploads, show error message
                showErrorAlert(`${failedUploads.length} document(s) failed to upload. Please check the errors and try again.`);
                return;
            }
            
            // Combine all successfully saved documents:
            // 1. New documents just uploaded in this attempt
            // 2. Documents that were successfully uploaded in previous attempts
            // 3. Attached existing documents
            const allDocuments = [...savedDocuments, ...successfullyUploadedDocuments, ...attachedDocuments];
            
            onSave(allDocuments);
        } catch (error) {
            console.error('Error saving documents:', error);
            showErrorAlert('Failed to save documents. Please try again.');
        }
    };

    const handleCancel = () => {
        // Cancel all ongoing uploads
        cancelAllUploads();
        onCancel();
    };

    return (
        <>
        <div
            style={{
                minHeight: '450px',
                maxHeight: '70vh',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {isCategoriesLoading ? (
                <div className="text-center py-5">
                    <CSpinner color="primary" />
                    <p className="mt-3">Loading categories...</p>
                </div>
            ) : (
                <CContainer>
                    <CRow className="mb-4">
                        <CCol md={3}>
                            <CFormSelect
                                value={selectedMainCategory}
                                onChange={(e) => handleMainCategoryChange(parseInt(e.target.value))}
                                options={[
                                    { label: ALL_CATEGORIES, value: NO_CATEGORY_SELECTED.toString() },
                                    ...categories.map(cat => ({ label: cat.text, value: cat.value.toString() }))
                                ]}
                                required
                                disabled={editAllEnabled || disableMainCategory}
                            />
                        </CCol>
                        <CCol md={3}>
                            <CMultiSelect
                                options={subcategoryOptions}
                                key={JSON.stringify(subcategoryOptions)}
                                optionsStyle='text'
                                optionsMaxHeight={300}
                                onChange={handleSubcategoryChange}
                                placeholder="Select Subcategory ..."
                                multiple={false}
                                search={true}
                                disabled={!selectedMainCategory || editAllEnabled || disableSubCategory}
                                selectionType="text"
                            />
                        </CCol>
                        <CCol md={6}>
                            <div className="d-flex align-items-center justify-content-end gap-3">
                                <div className="d-flex align-items-center">
                                    <CFormSwitch
                                        id="editAllSwitch"
                                        checked={editAllEnabled}
                                        onChange={(e) => handleEditAllToggle(e.target.checked)}
                                        disabled={disableMainCategory && (!selectedMainCategory || selectedMainCategory === NO_CATEGORY_SELECTED)}
                                    />
                                    <label htmlFor="editAllSwitch" className="ms-2 mb-0">Edit All</label>
                                </div>
                                <UploadDocumentButton
                                    disabled={!canUploadOrTakeImages}
                                    patientId={patientId}
                                    mainCategory={selectedMainCategory}
                                    selectedSubcategory={selectedSubcategory}
                                    onDocumentsProcessed={handleDocumentsProcessed}
                                    accept={acceptedFileTypes}
                                />
                                <TakeImagesButton
                                    disabled={!canUploadOrTakeImages}
                                    maxImages={3}
                                    categories={categories}
                                    patientId={patientId}
                                    selectedSubcategory={selectedSubcategory}
                                    onDocumentsProcessed={handleDocumentsProcessed}
                                />
                                {showAttachFromDocumentManager && (
                                    <AttachFromDocumentManagerButton
                                        disabled={!canUploadOrTakeImages}
                                        patientId={patientId}
                                        onDocumentsSelected={handleDocumentsAttached}
                                        defaultMainCategory={defaultMainCategory}
                                        defaultSubcategory={selectedSubcategory}
                                        disableMainCategory={disableMainCategory}
                                    />
                                )}
                            </div>
                        </CCol>
                    </CRow>

                    {(pendingDocuments.length > 0 || attachedDocuments.length > 0) && (
                        <div style={{ flex: '1', overflowY: 'auto' }}>
                            {pendingDocuments.length > 0 && (
                                <>
                                    <h5 className="mb-3">New Documents</h5>
                                    <CTable striped hover>
                                        <CTableHead>
                                            <CTableRow>
                                                <CTableHeaderCell style={{ width: '120px' }}>Preview</CTableHeaderCell>
                                                <CTableHeaderCell>Description *</CTableHeaderCell>
                                                <CTableHeaderCell style={{ width: '200px' }}>Category</CTableHeaderCell>
                                                <CTableHeaderCell style={{ width: '200px' }}>Subcategory</CTableHeaderCell>
                                                <CTableHeaderCell style={{ width: '80px' }}>Actions</CTableHeaderCell>
                                            </CTableRow>
                                        </CTableHead>
                                        <CTableBody>
                                            {pendingDocuments.map(doc => (
                                                <DocumentTableRow
                                                    key={doc.id}
                                                    document={doc}
                                                    categories={categories}
                                                    editAllEnabled={editAllEnabled}
                                                    disableMainCategory={disableMainCategory}
                                                    onDescriptionChange={handleDocumentDescriptionChange}
                                                    onCategoryChange={handleDocumentRowCategoryChange}
                                                    onSubcategoryChange={handleDocumentRowSubcategoryChange}
                                                    onDelete={handleDeleteDocument}
                                                    onCancelUpload={cancelUpload}
                                                />
                                            ))}
                                        </CTableBody>
                                    </CTable>
                                </>
                            )}

                            {attachedDocuments.length > 0 && (
                                <>
                                    <h5 className="mb-3 mt-3">Attached Existing Documents</h5>
                                    <CTable striped hover>
                                        <CTableHead>
                                            <CTableRow>
                                                <CTableHeaderCell style={{ width: '120px' }}>Preview</CTableHeaderCell>
                                                <CTableHeaderCell>Description</CTableHeaderCell>
                                                <CTableHeaderCell>Category</CTableHeaderCell>
                                                <CTableHeaderCell>Date</CTableHeaderCell>
                                                <CTableHeaderCell style={{ width: '80px' }}>Actions</CTableHeaderCell>
                                            </CTableRow>
                                        </CTableHead>
                                        <CTableBody>
                                            {attachedDocuments.map(doc => {
                                                const documentPreviewImage = getDocumentImage(
                                                    doc.id,
                                                    doc.documentUrl,
                                                    true,
                                                );
                                                const isImage = isDocumentImage(doc.documentUrl);

                                                return (
                                                    <CTableRow key={doc.id}>
                                                        <CTableDataCell>
                                                            <div
                                                                style={{
                                                                    width: '80px',
                                                                    height: '60px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    backgroundColor: 'transparent',
                                                                    borderRadius: '4px',
                                                                    overflow: 'hidden',
                                                                    cursor: 'default'
                                                                }}
                                                            >
                                                                {isImage && documentPreviewImage ? (
                                                                    <LazyImage
                                                                        src={documentPreviewImage}
                                                                        alt={doc.description || 'Document preview'}
                                                                        style={{
                                                                            borderRadius: '4px',
                                                                            maxWidth: '100%',
                                                                            maxHeight: '100%'
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    <DocumentIcon
                                                                        fileName={doc.documentUrl?.split('/').pop()}
                                                                        fileType={doc.documentMimeType || ''}
                                                                    />
                                                                )}
                                                            </div>
                                                        </CTableDataCell>
                                                        <CTableDataCell>{doc.description || 'N/A'}</CTableDataCell>
                                                        <CTableDataCell>{getCategoryNameByRefId(categories, doc.documentCategoryRefId)}</CTableDataCell>
                                                        <CTableDataCell>{new Date(doc.updatedDate ?? doc.createdDate).toLocaleDateString('en-US')}</CTableDataCell>
                                                        <CTableDataCell>
                                                            <CButton
                                                                color="danger"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleRemoveAttachedDocument(doc.id)}
                                                            >
                                                                <CIcon icon={cilTrash} />
                                                            </CButton>
                                                        </CTableDataCell>
                                                    </CTableRow>
                                                );
                                            })}
                                        </CTableBody>
                                    </CTable>
                                </>
                            )}
                        </div>
                    )}

                    {(pendingDocuments.length === 0 && attachedDocuments.length === 0) && (
                        <div className="text-center text-muted py-5">
                            <h5>No documents added yet</h5>
                            <p>
                                Select a category and subcategory, then upload documents or take images, or attach existing documents.
                                <br/>Supported image formats: {SUPPORTED_IMAGE_EXTENSIONS.join(', ').toUpperCase()}
                                <br/>Maximum file size: {configData.MAX_SIZE_DOCUMENT_ATTACHMENT}MB
                            </p>
                        </div>
                    )}
                </CContainer>
            )}
        </div>
        <div>
            {hasFailedUploads && (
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
                onClick={handleSave}
                disabled={!canSaveDocuments}
                loading={isLoading}
            >
                {hasFailedUploads ? 'Retry Failed Uploads' : 'Save Documents'} ({pendingDocuments.filter(doc => doc.uploadStatus !== UploadStatus.Success).length + successfullyUploadedDocuments.length + attachedDocuments.length})
            </CLoadingButton>
        </div>
        </>
    );
}