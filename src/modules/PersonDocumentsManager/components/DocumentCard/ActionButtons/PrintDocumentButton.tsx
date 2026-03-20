import React, { useCallback, useMemo, useState } from 'react';
import { MenuItem } from '@mui/material';
import { CButton, CSpinner } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilPrint } from '@coreui/icons';
import PersonDocumentService, { PersonDocument } from "../../../../../services/PersonDocumentService";
import { useErrorAlert } from '../../../../../hooks/useAlert';
import { isSupportedImageUrl } from "../../../utils";

const isPDFFile = (fileName: string): boolean => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    return extension === 'pdf';
};

const BLOB_CLEANUP_DELAY = 10000; // 10 seconds

const PRINT_IMAGE_STYLES = `
    body { 
        margin: 0; 
        padding: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        font-family: Arial, sans-serif;
    }
    img { 
        max-width: 100%; 
        max-height: 100%;
        border: 1px solid #ddd;
    }
    @media print {
        body { 
            padding: 0; 
            margin: 0;
        }
        img { 
            border: none; 
            max-width: 100%;
            max-height: 100%;
        }
    }
`;

interface PrintDocumentButtonProps {
    personDocument: PersonDocument;
    renderAs?: 'menuItem' | 'button';
    size?: 'sm' | 'lg';
    variant?: 'outline' | 'ghost';
    color?: string;
    title?: string;
    className?: string;
    onMenuClose?: () => void;
}

export function PrintDocumentButton({
    personDocument,
    renderAs = 'menuItem',
    size = 'sm',
    variant = 'ghost',
    color = 'secondary',
    title = 'Print document',
    className = '',
    onMenuClose,
}: PrintDocumentButtonProps) {
    const [isLoading, setIsLoading] = useState(false);
    const showErrorAlert = useErrorAlert();
    const documentService = useMemo(() => new PersonDocumentService(), []);

    const documentType = useMemo(() => {
        const documentUrl = personDocument.documentUrl || '';
        if (isSupportedImageUrl(documentUrl)) return 'image';
        if (isPDFFile(documentUrl)) return 'pdf';
        return 'other';
    }, [personDocument.documentUrl]);

    const createBlobUrl = useCallback((blob: Blob): string => {
        const url = window.URL.createObjectURL(blob);
        // Auto-cleanup after delay
        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, BLOB_CLEANUP_DELAY);
        return url;
    }, []);

    // Optimized image printing function - like original but non-modal
    const printImage = useCallback((imageUrl: string) => {
        const printWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes,toolbar=no,menubar=no,location=no,status=no');
        if (!printWindow) {
            showErrorAlert('Unable to open print window. Please check your browser popup settings.');
            return;
        }

        const htmlContent = `
            <html>
                <head>
                    <title>Print Document</title>
                    <style>${PRINT_IMAGE_STYLES}</style>
                </head>
                <body>
                    <img src="${imageUrl}" onload="window.print();" />
                </body>
            </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus(); // Give focus to the print window
    }, [showErrorAlert]);

    // Consolidated function for printing files (PDF and other documents) - non-modal
    const printFile = useCallback(async (documentId: string, expectedMimeType?: string) => {
        try {
            const fileData = await documentService.getDocumentFile(documentId);
            
            if (!fileData) {
                showErrorAlert('Failed to load document for printing.');
                return;
            }

            const blob = fileData instanceof Blob 
                ? fileData 
                : new Blob([fileData], { type: expectedMimeType || 'application/octet-stream' });
            
            const fileUrl = createBlobUrl(blob);
            const printWindow = window.open(fileUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes,toolbar=yes,menubar=yes,location=no,status=no');
            
            if (!printWindow) {
                showErrorAlert('Unable to open print window. Please check your browser popup settings.');
                URL.revokeObjectURL(fileUrl);
                return;
            }

            printWindow.focus(); // Give focus to the print window

            // For PDFs and other documents, let the browser handle the printing like original
            printWindow.addEventListener('load', () => {
                // Don't auto-print, let user decide when to print
            });

        } catch (error: any) {
            console.error('Error printing file:', error);
            
            if (error.response?.status === 404) {
                showErrorAlert('Document not found.');
            } else if (error.response?.status === 403) {
                showErrorAlert('Access denied. You may not have permission to view this document.');
            } else {
                showErrorAlert('Failed to print document. Please try again.');
            }
        }
    }, [documentService, createBlobUrl, showErrorAlert]);

    // Main print handler
    const handlePrintClick = useCallback(async (e: React.MouseEvent) => {
        e.stopPropagation();
        
        if (isLoading) return;
        
        onMenuClose?.(); // Close the menu immediately
        setIsLoading(true);
        
        try {
            switch (documentType) {
                case 'image':
                    const imageUrl = PersonDocumentService.getDocumentUrl(personDocument.id, false);
                    printImage(imageUrl);
                    break;
                    
                case 'pdf':
                    await printFile(personDocument.id, 'application/pdf');
                    break;
                    
                default:
                    await printFile(personDocument.id, personDocument.documentMimeType || undefined);
                    break;
            }
        } catch (error: any) {
            console.error('Error in print handler:', error);
            showErrorAlert('An unexpected error occurred while printing. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, documentType, personDocument.id, personDocument.documentMimeType, printImage, printFile, showErrorAlert, documentService, createBlobUrl]);

    return renderAs === 'button' ? (
        <CButton
            size={size}
            color={color}
            variant={variant}
            onClick={handlePrintClick}
            title={title}
            className={className}
            disabled={isLoading}
        >
            {isLoading ? (
                <CSpinner size="sm" />
            ) : (
                <CIcon icon={cilPrint} size="sm" />
            )}
        </CButton>
    ) : (
        <MenuItem onClick={handlePrintClick} disabled={isLoading}>
            <div className="d-flex align-items-center p-2 w-100">
                <CIcon icon={cilPrint} className="me-2" />
                <span className="flex-grow-1">Print</span>
            </div>
        </MenuItem>
    );
}
