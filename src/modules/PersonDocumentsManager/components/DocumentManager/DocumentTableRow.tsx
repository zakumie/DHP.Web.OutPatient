import React from 'react';
import {
    CTableRow,
    CTableDataCell,
    CFormInput,
    CFormSelect,
    CMultiSelect,
    CButton,
    CProgress,
    CProgressBar,
    CAlert,
    CSpinner,
    CTooltip,
} from '@coreui/react-pro';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import CIcon from '@coreui/icons-react';
import { cilTrash, cilCheckCircle, cilXCircle, cilBan } from '@coreui/icons';
import { PendingDocument, NO_CATEGORY_SELECTED, UploadStatus } from '../../types';
import { findMainCategoryForSubcategory } from '../../utils/findMainCategoryForSubcategory';
import { getSubcategoryOptions } from '../../utils/getSubcategoryOptions';
import { getCategoryNameByRefId } from '../../utils/getCategoryNameByRefId';
import { DocumentIcon } from './DocumentIcon';
import { isNativelySupportedImageFile, isNativelySupportedImageUrl, getDocumentTooltipText } from "../../utils";

interface DocumentTableRowProps {
    document: PendingDocument;
    categories: Option[];
    editAllEnabled: boolean;
    disableMainCategory?: boolean;
    onDescriptionChange: (docId: string, description: string) => void;
    onCategoryChange: (docId: string, mainCategoryId: string) => void;
    onSubcategoryChange: (docId: string, selected: Option[]) => void;
    onDelete: (docId: string) => void;
    onCancelUpload?: (docId: string) => void;
}

export function DocumentTableRow({
    document,
    categories,
    editAllEnabled,
    disableMainCategory = false,
    onDescriptionChange,
    onCategoryChange,
    onSubcategoryChange,
    onDelete,
    onCancelUpload
}: DocumentTableRowProps) {
    const documentMainCategory = document.selectedMainCategory || 
        findMainCategoryForSubcategory(categories, document.documentCategoryRefId);
    
    const documentSubcategoryOptions = getSubcategoryOptions(
        categories, 
        documentMainCategory, 
        document.documentCategoryRefId,
    );

    const getCategoryName = (categoryId: number) => {
        return getCategoryNameByRefId(categories, categoryId);
    };

    const renderDocumentPreview = () => {
        const tooltipText = getDocumentTooltipText(document);
        
        if (
            (document.file && isNativelySupportedImageFile(document.file))
            || (document.photoUrl && isNativelySupportedImageUrl(document.photoUrl))
        ) {
            return (
                <CTooltip content={tooltipText}>
                    <img
                        src={document.photoUrl}
                        alt={document.description}
                        style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain',
                            borderRadius: '4px',
                            cursor: 'help'
                        }}
                    />
                </CTooltip>
            );
        } else {
            return (
                <CTooltip content={tooltipText}>
                    <div 
                        style={{ 
                            width: '80px', 
                            height: '80px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            cursor: 'help'
                        }}
                    >
                        <DocumentIcon
                            fileName={document.file?.name}
                            fileType={document.file?.type}
                        />
                    </div>
                </CTooltip>
            );
        }
    };

    const getStatusDisplay = () => {
        switch (document.uploadStatus) {
            case UploadStatus.Uploading:
                return (
                    <div className="d-flex align-items-center w-100">
                        <CSpinner size="sm" className="me-2" />
                        <span className="small me-3">Uploading...</span>
                        <div className="flex-grow-1 me-3">
                            <CProgress color="info" value={document.uploadProgress}>
                                <CProgressBar className="text-dark">{document.uploadProgress}%</CProgressBar>
                            </CProgress>
                        </div>
                        {onCancelUpload && (
                            <CButton
                                size="sm"
                                variant="ghost"
                                color="secondary"
                                className="p-1"
                                onClick={() => onCancelUpload(document.id)}
                                title="Cancel upload"
                            >
                                <CIcon icon={cilBan} size="sm" />
                            </CButton>
                        )}
                    </div>
                );
            case UploadStatus.Success:
                return (
                    <div className="d-flex align-items-center text-success">
                        <CIcon icon={cilCheckCircle} className="me-2" />
                        <span className="small">Upload complete - Document saved and locked</span>
                    </div>
                );
            case UploadStatus.ClientError:
            case UploadStatus.ServerError:
                return (
                    <div className="d-flex flex-column w-100">
                        <div className="d-flex align-items-center text-danger mb-1">
                            <CIcon icon={cilXCircle} className="me-2" />
                            <span className="small">Upload failed</span>
                        </div>
                        {document.uploadError && (
                            <CAlert color="danger" className="small p-2 mb-0">
                                {document.uploadError}
                            </CAlert>
                        )}
                    </div>
                );
            case UploadStatus.Cancelled:
                return (
                    <div className="d-flex align-items-center text-warning">
                        <CIcon icon={cilBan} className="me-2" />
                        <span className="small">Upload cancelled</span>
                    </div>
                );
            default:
                return (
                    <span className="small text-muted">Ready to upload</span>
                );
        }
    };

    const isUploading = document.uploadStatus === UploadStatus.Uploading;
    const isSuccessfullyUploaded = document.uploadStatus === UploadStatus.Success;
    const isEditingDisabled = isUploading || isSuccessfullyUploaded;

    return (
        <>
            <CTableRow style={{ opacity: isSuccessfullyUploaded ? 0.7 : 1 }}>
                <CTableDataCell className="align-middle">
                    <div
                        style={{
                            width: '80px',
                            height: '80px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'transparent',
                            borderRadius: '4px',
                            overflow: 'hidden'
                        }}
                    >
                        {renderDocumentPreview()}
                    </div>
                </CTableDataCell>
                <CTableDataCell className="align-middle">
                    <CFormInput
                        type="text"
                        value={document.description}
                        onChange={(e) => onDescriptionChange(document.id, e.target.value)}
                        placeholder="Enter description..."
                        size="sm"
                        disabled={isEditingDisabled}
                        required
                        invalid={!document.description || document.description.trim() === ''}
                    />
                </CTableDataCell>
                <CTableDataCell className="align-middle">
                    {editAllEnabled ? (
                        <CFormSelect
                            value={documentMainCategory}
                            onChange={(e) => onCategoryChange(document.id, e.target.value)}
                            options={[
                                ...categories.map(cat => ({
                                    label: cat.text,
                                    value: cat.value.toString()
                                }))
                            ]}
                            size="sm"
                            required
                            disabled={disableMainCategory || isEditingDisabled}
                            invalid={!documentMainCategory || documentMainCategory === NO_CATEGORY_SELECTED}
                        />
                    ) : (
                        getCategoryName(documentMainCategory)
                    )}
                </CTableDataCell>
                <CTableDataCell className="align-middle">
                    {editAllEnabled ? (
                        <CMultiSelect
                            options={documentSubcategoryOptions.map(opt => ({
                                ...opt,
                                selected: opt.value.toString() === document.documentCategoryRefId.toString()
                            }))}
                            key={`${documentMainCategory}-${document.documentCategoryRefId}`}
                            optionsStyle='text'
                            optionsMaxHeight={300}
                            onChange={(selected) => onSubcategoryChange(document.id, selected)}
                            placeholder="Select Subcategory ..."
                            multiple={false}
                            search={true}
                            disabled={!documentMainCategory || documentMainCategory === NO_CATEGORY_SELECTED || isEditingDisabled}
                            selectionType="text"
                        />
                    ) : (
                        getCategoryName(document.documentCategoryRefId)
                    )}
                </CTableDataCell>
                <CTableDataCell className="align-middle">
                    <CButton
                        size="sm"
                        color="danger"
                        variant="ghost"
                        onClick={() => onDelete(document.id)}
                        title={isSuccessfullyUploaded ? "Cannot delete successfully uploaded document" : "Delete document"}
                        disabled={isEditingDisabled}
                    >
                        <CIcon icon={cilTrash} size="sm" />
                    </CButton>
                </CTableDataCell>
            </CTableRow>
            
            {/* Status row - only show if upload status is not idle */}
            {document.uploadStatus !== UploadStatus.Idle && (
                <CTableRow className="border-top-0">
                    <CTableDataCell colSpan={5} className="py-2" style={{ backgroundColor: '#f8f9fa' }}>
                        {getStatusDisplay()}
                    </CTableDataCell>
                </CTableRow>
            )}
        </>
    );
}