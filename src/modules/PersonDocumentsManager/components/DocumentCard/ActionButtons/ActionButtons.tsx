import React, { useState, useCallback } from 'react';
import { IconButton, Menu, MenuItem } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CIcon from '@coreui/icons-react';
import { cilPencil, cilTrash } from '@coreui/icons';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { PersonDocument } from "../../../../../services/PersonDocumentService";
import { DownloadDocumentButton } from './DownloadDocumentButton';
import { PrintDocumentButton } from './PrintDocumentButton';
import { EditDocumentModal } from '../EditDocumentModal';
import { DeleteConfirmationModal } from '../DeleteConfirmationModal';
import { useDeleteDocument } from '../../../hooks/useDeleteDocument';

interface DocumentCardActionButtonsProps {
    document: PersonDocument;
    categories: Option[];
    patientId: string;
    onEdit: () => void;
    onDelete: () => void;
}

export function ActionButtons({
    document,
    categories,
    patientId,
    onEdit,
    onDelete,
}: DocumentCardActionButtonsProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const open = Boolean(anchorEl);
    
    const { deleteDocument, isDeleting } = useDeleteDocument(onDelete);

    const handleMenuClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    }, []);

    const handleMenuClose = useCallback(() => {
        setAnchorEl(null);
    }, []);

    const handleEditClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setAnchorEl(null);
        setShowEditModal(true);
    }, []);

    const handleDeleteClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setAnchorEl(null);
        setShowDeleteModal(true);
    }, []);

    const handleEditSave = useCallback(() => {
        setShowEditModal(false);
        onEdit();
    }, [onEdit]);

    const handleEditCancel = useCallback(() => {
        setShowEditModal(false);
    }, []);

    const handleDeleteConfirm = useCallback(async () => {
        try {
            await deleteDocument(document.id);
            setShowDeleteModal(false);
        } catch (error) {
            // Error is already handled in the hook
        }
    }, [deleteDocument, document.id]);

    const handleDeleteCancel = useCallback(() => {
        setShowDeleteModal(false);
    }, []);

    return (
        <>
            <IconButton
                aria-label="document actions"
                id="document-actions-button"
                aria-controls={open ? 'document-actions-menu' : undefined}
                aria-expanded={open ? 'true' : undefined}
                aria-haspopup="true"
                onClick={handleMenuClick}
                size="small"
            >
                <MoreVertIcon />
            </IconButton>
            <Menu
                id="document-actions-menu"
                MenuListProps={{
                    'aria-labelledby': 'document-actions-button',
                }}
                anchorEl={anchorEl}
                open={open}
                onClose={handleMenuClose}
                PaperProps={{
                    style: {
                        minWidth: '160px',
                    },
                }}
            >
                <DownloadDocumentButton
                    personDocument={document}
                    onMenuClose={handleMenuClose}
                />
                <PrintDocumentButton
                    personDocument={document}
                    onMenuClose={handleMenuClose}
                />
                <MenuItem onClick={handleEditClick}>
                    <div className="d-flex align-items-center p-2 w-100">
                        <CIcon icon={cilPencil} className="me-2" />
                        <span className="flex-grow-1">Edit</span>
                    </div>
                </MenuItem>
                <MenuItem onClick={handleDeleteClick}>
                    <div className="d-flex align-items-center p-2 w-100 text-danger">
                        <CIcon icon={cilTrash} className="me-2" />
                        <span className="flex-grow-1">Delete</span>
                    </div>
                </MenuItem>
            </Menu>
            
            {showEditModal && (
                <EditDocumentModal
                    visible={showEditModal}
                    document={document}
                    categories={categories}
                    patientId={patientId}
                    onSave={handleEditSave}
                    onCancel={handleEditCancel}
                />
            )}
            
            <DeleteConfirmationModal
                visible={showDeleteModal}
                onClose={handleDeleteCancel}
                onConfirm={handleDeleteConfirm}
                message="Are you sure you want to delete this document? This action cannot be undone."
                isLoading={isDeleting}
            />
        </>
    );
}
