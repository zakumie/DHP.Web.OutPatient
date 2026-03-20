import React from 'react';
import { MenuItem } from '@mui/material';
import CIcon from '@coreui/icons-react';
import { cilCloudDownload } from '@coreui/icons';
import PersonDocumentService, { PersonDocument } from "../../../../../services/PersonDocumentService";
import { useErrorAlert } from '../../../../../hooks/useAlert';

interface DownloadDocumentButtonProps {
    personDocument: PersonDocument;
    onMenuClose?: () => void;
}

const DEFAULT_FILE_NAME = 'document';

export function DownloadDocumentButton({
    personDocument,
    onMenuClose,
}: DownloadDocumentButtonProps) {
    const showErrorAlert = useErrorAlert();
    const handleDownloadClick = async (e: React.MouseEvent) => {
        e.stopPropagation();
        onMenuClose?.(); // Close the menu immediately
        
        try {
            const personDocumentService = new PersonDocumentService();
            const fileData = await personDocumentService.getDocumentFile(personDocument.id);
            
            if (fileData) {
                const blob = fileData instanceof Blob ? fileData : new Blob([fileData], {
                    type: personDocument.documentMimeType || 'application/octet-stream' 
                });
                
                // Create download link with the blob
                const link = document.createElement('a');
                document.body.appendChild(link);
                link.href = window.URL.createObjectURL(blob);
                // Generate filename
                const fileName = personDocument.documentUrl ? personDocument.documentUrl.split('/').pop() || DEFAULT_FILE_NAME : DEFAULT_FILE_NAME;
                
                link.download = fileName;
                link.click();
                // Cleanup
                URL.revokeObjectURL(link.href);
                document.body.removeChild(link);
            } else {
                showErrorAlert('Failed to download document. File not found or unavailable.');
            }
        } catch (error: any) {
            console.error('Error downloading document:', error);
            if (error.response?.status === 404) {
                showErrorAlert('File not found');
            } else {
                showErrorAlert('Failed to download document. Please try again or contact support if the problem persists.');
            }
        }
    };

    return (
        <MenuItem onClick={handleDownloadClick}>
            <div className="d-flex align-items-center p-2 w-100">
                <CIcon icon={cilCloudDownload} className="me-2" />
                <span className="flex-grow-1">Download</span>
            </div>
        </MenuItem>
    );
}
