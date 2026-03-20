import React, { useEffect } from 'react';
import {
    CRow,
    CCol,
    CFormSelect,
    CTable,
    CTableHead,
    CTableRow,
    CTableHeaderCell,
    CTableBody,
    CTableDataCell,
    CMultiSelect,
    CFormSwitch,
    CSpinner,
    CButton,
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash } from '@coreui/icons';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { ALL_CATEGORIES, NO_CATEGORY_SELECTED } from '../../types';
import { getSubcategoryOptions } from '../../utils/getSubcategoryOptions';
import { getCategoryNameByRefId } from '../../utils/getCategoryNameByRefId';
import { getDocumentImage } from '../../utils/getDocumentImage';
import { isDocumentImage } from '../../utils';
import { DocumentIcon } from './DocumentIcon';
import { DocumentTableRow } from './DocumentTableRow';
import { UploadDocumentButton } from './UploadDocumentButton';
import { TakeImagesButton } from './TakeImagesButton';
import { AttachFromDocumentManagerButton } from './AttachFromDocumentManagerButton';
import { LazyImage } from '../../../../components/image/LazyImage/LazyImage';
import { SUPPORTED_IMAGE_EXTENSIONS } from '../../constants';
import configData from '../../../../config.json';
import {
    DocumentManagerState,
    DocumentManagerActions,
    DocumentManagerDerived,
} from '../../hooks/useDocumentManager';
import styles from '../../styles.module.css';

interface DocumentManagerProps {
    patientId: string;
    defaultMainCategory?: number;
    defaultSubCategory?: number;
    disableMainCategory?: boolean;
    disableSubCategory?: boolean;
    showEditAll?: boolean,
    showAttachFromDocumentManager?: boolean;
    title?: string;
    className?: string;
    style?: React.CSSProperties;
    showEmptyState?: boolean;
    emptyStateMessage?: string;
    // Hook values passed from parent
    state: DocumentManagerState;
    actions: DocumentManagerActions;
    derived: DocumentManagerDerived;
    categories: Option[];
    isCategoriesLoading: boolean;
    cancelUpload: (docId: string) => void;

    onMainCategoryChange?: (id: number) => void;
    onSubCategoryChange?: (id: number) => void;
}

export function DocumentManager({
    patientId,
    defaultMainCategory,
    defaultSubCategory,
    disableMainCategory = false,
    disableSubCategory = false,
    showAttachFromDocumentManager = false,
    showEditAll = true,
    title = "Document Manager",
    className,
    style,
    showEmptyState = true,
    emptyStateMessage,
    // Hook values
    state,
    actions,
    derived,
    categories,
    isCategoriesLoading,
    cancelUpload,
    onMainCategoryChange,
    onSubCategoryChange
}: DocumentManagerProps) {
    const {
        selectedMainCategory,
        selectedSubcategory,
        pendingDocuments,
        editAllEnabled,
        attachedDocuments,
    } = state;

    const {
        handleMainCategoryChange,
        handleSubcategoryChange,
        handleDocumentsProcessed,
        handleDeleteDocument,
        handleDocumentRowCategoryChange,
        handleDocumentRowSubcategoryChange,
        handleDocumentDescriptionChange,
        handleEditAllToggle,
        handleDocumentsAttached,
        handleRemoveAttachedDocument,
    } = actions;

    const {
        canUploadOrTakeImages,
        acceptedFileTypes,
    } = derived;

    const subcategoryOptions = getSubcategoryOptions(categories, selectedMainCategory, selectedSubcategory);

    if (isCategoriesLoading) {
        return (
            <div className="text-center py-5">
                <CSpinner color="primary" />
                <p className="mt-3">Loading categories...</p>
            </div>
        );
    }

    return (
        <div className={className} style={style}>
            {title && <h4 className="mb-4">{title}</h4>}
            
            <CRow className="mb-4">
                <CCol md={3}>
                    <CFormSelect
                        value={selectedMainCategory}
                        onChange={(e) => {
                            if(onMainCategoryChange) {
                                onMainCategoryChange(parseInt(e.target.value));
                            }
                            handleMainCategoryChange(parseInt(e.target.value))}
                        }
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
                        onChange={(e) => {
                            if(e[0]?.value) {
                                const id = parseInt(e[0].value.toString())
                                if(!isNaN(id) && onSubCategoryChange) {
                                    onSubCategoryChange(id);
                                }
                            }
                            handleSubcategoryChange(e);
                        }}
                        placeholder="Select Subcategory ..."
                        multiple={false}
                        search={true}
                        disabled={!selectedMainCategory || editAllEnabled || disableSubCategory}
                        selectionType="text"
                    />
                </CCol>
                <CCol md={6}>
                    <div className="d-flex align-items-center justify-content-end gap-3">
                        {showEditAll &&
                        <div className="d-flex align-items-center">
                            <CFormSwitch
                                id="editAllSwitch"
                                checked={editAllEnabled}
                                onChange={(e) => handleEditAllToggle(e.target.checked)}
                                disabled={disableMainCategory && (!selectedMainCategory || selectedMainCategory === NO_CATEGORY_SELECTED)}
                            />
                            <label htmlFor="editAllSwitch" className="ms-2 mb-0">Edit All</label>
                        </div>
                        }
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
                                defaultSubcategory={defaultSubCategory}
                                disableMainCategory={disableMainCategory}
                            />
                        )}
                    </div>
                </CCol>
            </CRow>

            {(pendingDocuments.length > 0 || attachedDocuments.length > 0) && (
                <div className={styles.documentsContainer}>
                    {pendingDocuments.length > 0 && (
                        <>
                            <h5 className="mb-3">New Documents</h5>
                            <CTable striped hover>
                                <CTableHead>
                                    <CTableRow>
                                        <CTableHeaderCell className={styles.previewColumn}>Preview</CTableHeaderCell>
                                        <CTableHeaderCell>Description *</CTableHeaderCell>
                                        <CTableHeaderCell className={styles.categoryColumn}>Category</CTableHeaderCell>
                                        <CTableHeaderCell className={styles.subcategoryColumn}>Subcategory</CTableHeaderCell>
                                        <CTableHeaderCell className={styles.actionsColumn}>Actions</CTableHeaderCell>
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
                                        <CTableHeaderCell className={styles.previewColumn}>Preview</CTableHeaderCell>
                                        <CTableHeaderCell>Description</CTableHeaderCell>
                                        <CTableHeaderCell>Category</CTableHeaderCell>
                                        <CTableHeaderCell>Date</CTableHeaderCell>
                                        <CTableHeaderCell className={styles.actionsColumn}>Actions</CTableHeaderCell>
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
                                                    <div className={styles.attachedDocumentPreview}>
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

            {showEmptyState && (pendingDocuments.length === 0 && attachedDocuments.length === 0) && (
                <div className="text-center text-muted py-5">
                    <h5>No documents added yet</h5>
                    <p>
                        {emptyStateMessage || (
                            <>
                                Select a category and subcategory, then upload documents or take images, or attach existing documents.
                                <br/>Supported image formats: {SUPPORTED_IMAGE_EXTENSIONS.join(', ').toUpperCase()}
                                <br/>Maximum file size: {configData.MAX_SIZE_DOCUMENT_ATTACHMENT}MB
                            </>
                        )}
                    </p>
                </div>
            )}
        </div>
    );
}
