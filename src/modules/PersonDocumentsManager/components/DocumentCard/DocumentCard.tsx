import React, { useCallback, useMemo, useState } from 'react';
import {
    CCard,
    CCardBody,
    CRow,
    CCol,
    CFormCheck,
} from '@coreui/react-pro';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { getCategoryNameByRefId } from '../../utils/getCategoryNameByRefId';
import { getDocumentImage } from '../../utils/getDocumentImage';
import { ActionButtons } from './ActionButtons/ActionButtons';
import { ImagePreviewModal } from '../../../../components/image/ImagePreviewModal';
import { PersonDocument } from "../../../../services/PersonDocumentService";
import { LazyImage } from '../../../../components/image/LazyImage/LazyImage';
import { isNativelySupportedImageUrl, isPDFDocument, openPDFInBrowser } from "../../utils";
import { DocumentIcon } from '../DocumentManager/DocumentIcon';

interface DocumentCardProps {
    document: PersonDocument;
    categories: Option[];
    patientId: string;
    onEdit: () => void;
    onDelete: () => void;
    selectionMode?: boolean;
    isSelected?: boolean;
    onSelectionChange?: (documentId: string, isSelected: boolean) => void;
}

export function DocumentCard({
    document,
    categories,
    patientId,
    onEdit,
    onDelete,
    selectionMode = false,
    isSelected = false,
    onSelectionChange,
}: DocumentCardProps) {
    const [showImageModal, setShowImageModal] = useState(false);
    
    const categoryName = useMemo(() => getCategoryNameByRefId(categories, document.documentCategoryRefId), [
        categories,
        document.documentCategoryRefId],
    );
    const documentImage = useMemo(() => getDocumentImage(
        document.id,
        document.documentUrl,
    ), [document.id, document.documentUrl]);
    const documentPreviewImage = useMemo(() => getDocumentImage(
        document.id,
        document.documentUrl,
        true,
    ), [document.id, document.documentUrl]);
    const isImage = useMemo(() => isNativelySupportedImageUrl(document.documentUrl || ''), [document.documentUrl]);
    const isPDF = useMemo(() => isPDFDocument(document.documentUrl, document.documentMimeType), [document.documentUrl, document.documentMimeType]);

    const handleDocumentPreviewClick = useCallback(() => {
        if (isImage) {
            setShowImageModal(true);
        } else if (isPDF) {
            openPDFInBrowser(document.id);
        } else {
            // For other document types, we could potentially open them in a new tab or show a preview modal
            // For now, we'll just do nothing for other document types
        }
    }, [isImage, isPDF, document.id, document.documentUrl]);

    const renderDocumentPreview = () => {
        if (isImage && documentPreviewImage) {
            return (
                <LazyImage
                    src={documentPreviewImage}
                    alt={document.description || 'Document preview'}
                    style={{
                        borderRadius: '8px',
                    }}
                />
            );
        } else {
            return (
                <DocumentIcon
                    fileName={document.documentUrl?.split('/').pop()}
                    fileType={document.documentMimeType || ''}
                />
            );
        }
    };

    const handleSelectionChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        if (onSelectionChange) {
            onSelectionChange(document.id, event.target.checked);
        }
    }, [document.id, onSelectionChange]);

    return (
        <>
            <CCard
                className="h-100 shadow-sm"
            >
                <CCardBody className="p-0">
                    <CRow className="g-0 h-100">
                        {selectionMode && (
                            <CCol xs={1} className="d-flex align-items-center justify-content-center p-2">
                                <CFormCheck
                                    checked={isSelected}
                                    onChange={handleSelectionChange}
                                />
                            </CCol>
                        )}
                        <CCol xs={selectionMode ? 2 : 3} className="d-flex align-items-center justify-content-center p-2">
                            <div
                                style={{
                                    width: '240px',
                                    height: '120px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: 'transparent',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    cursor: (isImage || isPDF) ? 'pointer' : 'default'
                                }}
                                onClick={handleDocumentPreviewClick}
                            >
                                {renderDocumentPreview()}
                            </div>
                        </CCol>
                        <CCol xs={selectionMode ? 7 : 7} className="p-3">
                            <div className="small">
                                <div className="mb-1">
                                    <strong>Description:</strong> {document.description || 'N/A'}
                                </div>
                                <div>
                                    <strong>Date:</strong> {new Date(document.updatedDate ?? document.createdDate).toLocaleDateString('en-US')}
                                </div>
                                <div className="mb-1">
                                    <strong>Document Subcategory:</strong> {categoryName}
                                </div>
                            </div>
                        </CCol>
                        {!selectionMode && (
                            <CCol xs={2} className="p-2 d-flex flex-column justify-content-start align-items-end">
                                <ActionButtons
                                    document={document}
                                    categories={categories}
                                    patientId={patientId}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            </CCol>
                        )}
                    </CRow>
                </CCardBody>
                </CCard>

            {isImage && documentImage && (
                <ImagePreviewModal
                    visible={showImageModal}
                    onClose={() => setShowImageModal(false)}
                    imageSrc={documentImage}
                    title="Document Preview"
                />
            )}
        </>
    );
}