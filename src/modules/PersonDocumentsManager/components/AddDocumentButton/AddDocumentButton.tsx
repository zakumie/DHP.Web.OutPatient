import React, { useState } from 'react';
import { CButton } from '@coreui/react-pro';
import { AddDocumentModal } from '../AddDocumentModal';
import { PersonDocument } from '../../../../services/PersonDocumentService';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import OverflowToolTip from 'components/tooltip/OverflowTooltip';

interface AddDocumentButtonProps {
    patientId: string;
    onSave: (savedDocuments?: PersonDocument[]) => void;
    variant?: 'button' | 'icon' | 'text';
    iconVariant?: 'default' | 'header';
    defaultMainCategory?: number;
    disableMainCategory?: boolean;
    defaultSubCategory?: number;
    disableSubCategory?: boolean;
    showAttachFromDocumentManager?: boolean;
}

export function AddDocumentButton({
    patientId,
    onSave,
    variant = 'button',
    iconVariant = 'default',
    defaultMainCategory,
    disableMainCategory = false,
    defaultSubCategory,
    disableSubCategory = false,
    showAttachFromDocumentManager = false,
}: AddDocumentButtonProps) {
    const [showAddModal, setShowAddModal] = useState(false);

    const handleAddClick = () => {
        setShowAddModal(true);
    };

    const handleSave = async (savedDocuments: PersonDocument[]) => {
        setShowAddModal(false);
        onSave(savedDocuments);
    };

    const handleCancel = () => {
        setShowAddModal(false);
    };

    return (
        <>
            {variant === 'icon' ? (
                <OverflowToolTip
                    title="Document Manager"
                    placement="top"
                    arrow
                >
                    <UploadFileIcon
                        onClick={handleAddClick}
                        style={{ cursor: 'pointer', color: '#6B7A99', fontSize: '18px' }}
                    />
                </OverflowToolTip>
            ) : variant === 'text' ? (
                <span
                    onClick={handleAddClick}
                    style={{ 
                        cursor: 'pointer',
                        color: '#0070E4',
                        fontWeight: 'normal',
                        marginLeft: '4px',
                        marginRight: '4px'
                    }}
                >
                    + Add Image
                </span>
            ) : (
                <CButton
                    size="sm"
                    color="primary"
                    onClick={handleAddClick}
                >
                    Add
                </CButton>
            )}
            {showAddModal && (
                <AddDocumentModal
                    visible={showAddModal}
                    patientId={patientId}
                    onSave={handleSave}
                    onCancel={handleCancel}
                    defaultMainCategory={defaultMainCategory}
                    disableMainCategory={disableMainCategory}
                    defaultSubCategory={defaultSubCategory}
                    disableSubCategory={disableSubCategory}
                    showAttachFromDocumentManager={showAttachFromDocumentManager}
                />
            )}
        </>
    );
}
