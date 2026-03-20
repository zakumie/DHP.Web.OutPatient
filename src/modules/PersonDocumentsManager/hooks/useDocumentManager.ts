import { useState, useEffect, useCallback, useMemo } from 'react';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { NO_CATEGORY_SELECTED, PendingDocument, UploadStatus } from '../types';
import { validateFileForCategory, revokeImagePreviewUrl } from '../utils';
import { useErrorAlert } from '../../../hooks/useAlert';
import { useSaveDocuments } from './useSaveDocuments';
import { PersonDocument } from '../../../services/PersonDocumentService';
import { useDocumentsCategories } from './useDocumentsCategories';
import { useAcceptedFileTypes } from './useAcceptedFileTypes';

export interface DocumentManagerConfig {
    patientId: string;
    defaultMainCategory?: number;
    defaultSubCategory?: number;
    disableMainCategory?: boolean;
    disableSubCategory?: boolean;
    showAttachFromDocumentManager?: boolean;
}

export interface DocumentManagerState {
    selectedMainCategory: number;
    selectedSubcategory: number;
    pendingDocuments: PendingDocument[];
    editAllEnabled: boolean;
    attachedDocuments: PersonDocument[];
    successfullyUploadedDocuments: PersonDocument[];
}

export interface DocumentManagerActions {
    handleMainCategoryChange: (newMainCategory: number) => void;
    handleSubcategoryChange: (selected: Option[]) => void;
    handleDocumentsProcessed: (newDocuments: PendingDocument[]) => void;
    handleDeleteDocument: (docId: string) => void;
    handleDocumentUpdate: (docId: string, updates: Partial<PendingDocument>) => void;
    handleDocumentRowCategoryChange: (docId: string, mainCategoryId: string) => void;
    handleDocumentRowSubcategoryChange: (docId: string, selected: Option[]) => void;
    handleDocumentDescriptionChange: (docId: string, description: string) => void;
    handleEditAllToggle: (isEnabled: boolean) => void;
    handleDocumentsAttached: (documents: PersonDocument[]) => void;
    handleRemoveAttachedDocument: (documentId: string) => void;
    handleSave: () => Promise<PersonDocument[]>;
    handleReset: () => void;
    validateDocuments: () => { isValid: boolean; errorMessage?: string };
}

export interface DocumentManagerDerived {
    canUploadOrTakeImages: boolean;
    hasInvalidDocuments: boolean;
    hasUploadingDocuments: boolean;
    hasFailedUploads: boolean;
    canSaveDocuments: boolean;
    acceptedFileTypes: string;
    totalDocumentCount: number;
}

export type UseDocumentManagerType = ReturnType<typeof useDocumentManager>

export function useDocumentManager(config: DocumentManagerConfig, onSave?: (savedDocuments: PersonDocument[]) => void) {
    const { patientId, defaultMainCategory, defaultSubCategory, disableMainCategory = false, disableSubCategory = false } = config;
    
    const [selectedMainCategory, setSelectedMainCategory] = useState<number>(defaultMainCategory ?? NO_CATEGORY_SELECTED);
    const [selectedSubcategory, setSelectedSubcategory] = useState<number>(defaultSubCategory ?? NO_CATEGORY_SELECTED);
    const [pendingDocuments, setPendingDocuments] = useState<PendingDocument[]>([]);
    const [editAllEnabled, setEditAllEnabled] = useState<boolean>(false);
    const [attachedDocuments, setAttachedDocuments] = useState<PersonDocument[]>([]);
    const [successfullyUploadedDocuments, setSuccessfullyUploadedDocuments] = useState<PersonDocument[]>([]);
    
    const showErrorAlert = useErrorAlert();
    const { saveDocuments, isLoading, cancelUpload, cancelAllUploads } = useSaveDocuments();
    const { categories, isLoading: isCategoriesLoading } = useDocumentsCategories();
    const acceptedFileTypes = useAcceptedFileTypes(selectedMainCategory);
    
    useEffect(() => {
        return () => {
            cancelAllUploads();
        };
    }, [cancelAllUploads]);

    // Cleanup function to cancel all uploads when component unmounts or modal closes
    useEffect(() => {
        return () => {
            // Clean up any object URLs when component unmounts
            pendingDocuments.forEach(doc => {
                if (doc.photoUrl) {
                    revokeImagePreviewUrl(doc.photoUrl);
                }
            });
        };
    }, [pendingDocuments]);

    // Derived state
    const canUploadOrTakeImages = Boolean(selectedMainCategory && selectedMainCategory !== NO_CATEGORY_SELECTED && selectedSubcategory && selectedSubcategory !== NO_CATEGORY_SELECTED);
    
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
    
    const totalDocumentCount = pendingDocuments.filter(doc => doc.uploadStatus !== UploadStatus.Success).length + 
                              successfullyUploadedDocuments.length + 
                              attachedDocuments.length;

    // Action handlers
    const handleMainCategoryChange = useCallback((newMainCategory: number) => {
        setSelectedMainCategory(newMainCategory);
        setSelectedSubcategory(NO_CATEGORY_SELECTED); // Do not set a default subcategory here because if you can change the main category, you cannot set a default subcategory—it does not make sense.
        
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
    }, [editAllEnabled]);

    const handleSubcategoryChange = useCallback((selected: Option[]) => {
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
    }, [editAllEnabled]);

    const handleDocumentsProcessed = useCallback((newDocuments: PendingDocument[]) => {
        // Documents are already validated (file size and category) in the button components
        setPendingDocuments(prev => [...prev, ...newDocuments]);
    }, []);

    const handleDeleteDocument = useCallback((docId: string) => {
        // Cancel upload if it's in progress
        cancelUpload(docId);
        
        // Clean up object URL before removing document
        setPendingDocuments(prev => {
            const docToDelete = prev.find(doc => doc.id === docId);
            if (docToDelete && docToDelete.photoUrl) {
                revokeImagePreviewUrl(docToDelete.photoUrl);
            }
            return prev.filter(doc => doc.id !== docId);
        });
    }, [cancelUpload]);

    const handleDocumentUpdate = useCallback((docId: string, updates: Partial<PendingDocument>) => {
        setPendingDocuments(prev => prev.map(doc =>
            doc.id === docId ? { ...doc, ...updates } : doc
        ));
    }, []);

    const handleDocumentRowCategoryChange = useCallback((docId: string, mainCategoryId: string) => {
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
    }, []);

    const handleDocumentRowSubcategoryChange = useCallback((docId: string, selected: Option[]) => {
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
    }, []);

    const handleDocumentDescriptionChange = useCallback((docId: string, description: string) => {
        setPendingDocuments(prev => prev.map(doc =>
            doc.id === docId
                ? {
                    ...doc,
                    description: description
                }
                : doc
        ));
    }, []);

    const handleEditAllToggle = useCallback((isEnabled: boolean) => {
        setEditAllEnabled(isEnabled);

        if (selectedMainCategory !== NO_CATEGORY_SELECTED && selectedSubcategory !== NO_CATEGORY_SELECTED) {
            setPendingDocuments(prev => prev.map(doc => ({
                ...doc,
                selectedMainCategory,
                documentCategoryRefId: selectedSubcategory,
            })));
        }
    }, [selectedMainCategory, selectedSubcategory]);

    const handleDocumentsAttached = useCallback((documents: PersonDocument[]) => {
        setAttachedDocuments(prev => [...prev, ...documents]);
    }, []);

    const handleRemoveAttachedDocument = useCallback((documentId: string) => {
        setAttachedDocuments(prev => prev.filter(doc => doc.id !== documentId));
    }, []);

    const validateDocuments = useCallback((): { isValid: boolean; errorMessage?: string } => {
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
    }, [
        pendingDocuments, 
        attachedDocuments, 
        successfullyUploadedDocuments, 
        hasUploadingDocuments, 
        editAllEnabled, 
        selectedMainCategory, 
        selectedSubcategory
    ]);

    const handleSave = useCallback(async () => {
        const validation = validateDocuments();

        if (!validation.isValid) {
            if (validation.errorMessage) {
                showErrorAlert(validation.errorMessage);
            }
            return [];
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
                return [];
            }
            
            // Combine all successfully saved documents:
            // 1. New documents just uploaded in this attempt
            // 2. Documents that were successfully uploaded in previous attempts
            // 3. Attached existing documents
            const allDocuments = [...savedDocuments, ...successfullyUploadedDocuments, ...attachedDocuments];
            
            if (onSave) {
                onSave(allDocuments);
            }

            return allDocuments;
        } catch (error) {
            console.error('Error saving documents:', error);
            showErrorAlert('Failed to save documents. Please try again.');

            return [];
        }
    }, [
        validateDocuments, 
        showErrorAlert, 
        pendingDocuments, 
        saveDocuments, 
        patientId, 
        handleDocumentUpdate, 
        successfullyUploadedDocuments, 
        attachedDocuments, 
        onSave,
    ]);

    const handleReset = useCallback(() => {
        // Get current pending documents to clean up URLs
        setPendingDocuments(prev => {
            // Clean up object URLs before resetting
            prev.forEach(doc => {
                if (doc.photoUrl) {
                    revokeImagePreviewUrl(doc.photoUrl);
                }
            });
            return [];
        });
        
        setSelectedMainCategory(defaultMainCategory ?? NO_CATEGORY_SELECTED);
        setSelectedSubcategory(defaultSubCategory ?? NO_CATEGORY_SELECTED);
        setEditAllEnabled(false);
        setAttachedDocuments([]);
        setSuccessfullyUploadedDocuments([]);
    }, [defaultMainCategory, defaultSubCategory]);

    // Memoized return values
    const state: DocumentManagerState = useMemo(() => ({
        selectedMainCategory,
        selectedSubcategory,
        pendingDocuments,
        editAllEnabled,
        attachedDocuments,
        successfullyUploadedDocuments,
    }), [selectedMainCategory, selectedSubcategory, pendingDocuments, editAllEnabled, attachedDocuments, successfullyUploadedDocuments]);

    const actions: DocumentManagerActions = useMemo(() => ({
        handleMainCategoryChange,
        handleSubcategoryChange,
        handleDocumentsProcessed,
        handleDeleteDocument,
        handleDocumentUpdate,
        handleDocumentRowCategoryChange,
        handleDocumentRowSubcategoryChange,
        handleDocumentDescriptionChange,
        handleEditAllToggle,
        handleDocumentsAttached,
        handleRemoveAttachedDocument,
        handleSave,
        handleReset,
        validateDocuments,
    }), [
        handleMainCategoryChange,
        handleSubcategoryChange,
        handleDocumentsProcessed,
        handleDeleteDocument,
        handleDocumentUpdate,
        handleDocumentRowCategoryChange,
        handleDocumentRowSubcategoryChange,
        handleDocumentDescriptionChange,
        handleEditAllToggle,
        handleDocumentsAttached,
        handleRemoveAttachedDocument,
        handleSave,
        handleReset,
        validateDocuments,
    ]);

    const derived: DocumentManagerDerived = useMemo(() => ({
        canUploadOrTakeImages,
        hasInvalidDocuments,
        hasUploadingDocuments,
        hasFailedUploads,
        canSaveDocuments,
        acceptedFileTypes: acceptedFileTypes || '',
        totalDocumentCount,
    }), [canUploadOrTakeImages, hasInvalidDocuments, hasUploadingDocuments, hasFailedUploads, canSaveDocuments, acceptedFileTypes, totalDocumentCount]);

    return {
        state,
        actions,
        derived,
        categories,
        isCategoriesLoading,
        isLoading,
        cancelUpload,
        cancelAllUploads,
    };
}
