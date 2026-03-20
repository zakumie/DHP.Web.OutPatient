import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CButton, CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilPaperclip } from '@coreui/icons';
import { DocumentList } from '../DocumentList';
import { PersonDocument } from '../../../../services/PersonDocumentService';
import { fetchPersonDocuments } from '../../../../reducers/personDocuments/personDocumentActions';
import { 
    selectPersonDocumentsByPatientId, 
    selectPersonDocumentsLoadingByPatientId,
    selectPersonDocumentsErrorByPatientId 
} from '../../../../reducers/personDocuments/personDocumentSelectors';
import { RootState } from '../../../../reducers';
import styles from '../../styles.module.css';

interface AttachFromDocumentManagerButtonProps {
    disabled: boolean;
    patientId: string;
    onDocumentsSelected: (documents: PersonDocument[]) => void;
    defaultMainCategory?: number;
    defaultSubcategory?: number;
    disableMainCategory?: boolean;
}

export function AttachFromDocumentManagerButton({
    disabled,
    patientId,
    onDocumentsSelected,
    defaultMainCategory,
    defaultSubcategory,
    disableMainCategory = false,
}: AttachFromDocumentManagerButtonProps) {
    const dispatch = useDispatch();
    const [showModal, setShowModal] = useState(false);
    const [selectedDocuments, setSelectedDocuments] = useState<PersonDocument[]>([]);
    const documents = useSelector((state: RootState) => selectPersonDocumentsByPatientId(state, patientId));
    const isLoading = useSelector((state: RootState) => selectPersonDocumentsLoadingByPatientId(state, patientId));
    const error = useSelector((state: RootState) => selectPersonDocumentsErrorByPatientId(state, patientId));

    useEffect(() => {
        if (patientId) {
            dispatch(fetchPersonDocuments(patientId) as any);
        }
    }, [dispatch, patientId]);

    const handleButtonClick = () => {
        setShowModal(true);
        setSelectedDocuments([]);
    };

    const handleModalClose = () => {
        setShowModal(false);
        setSelectedDocuments([]);
    };

    const handleAttach = () => {
        onDocumentsSelected(selectedDocuments);
        setShowModal(false);
        setSelectedDocuments([]);
    };

    const handleSelectionChange = (documents: PersonDocument[]) => {
        setSelectedDocuments(documents);
    };

    const handleRetry = () => {
        dispatch(fetchPersonDocuments(patientId) as any);
    };

    return (
        <>
            <CButton
                color="secondary"
                variant="outline"
                onClick={handleButtonClick}
                disabled={disabled}
                size="sm"
                className={styles.compactButton}
            >
                <CIcon icon={cilPaperclip} className="me-1" size="sm" />
                Attach From Document Manager
            </CButton>

            <CModal visible={showModal} onClose={handleModalClose} size="xl" backdrop="static">
                <CModalHeader>
                    <CModalTitle>Select Documents to Attach</CModalTitle>
                </CModalHeader>
                <CModalBody className={styles.modalBody}>
                    <DocumentList
                        isLoading={isLoading}
                        documents={documents}
                        patientId={patientId}
                        onEditDocument={() => {}} // Disabled in selection mode
                        onDeleteDocument={() => {}} // Disabled in selection mode
                        error={error}
                        onRetry={handleRetry}
                        selectionMode={true}
                        selectedDocuments={selectedDocuments}
                        onSelectionChange={handleSelectionChange}
                        defaultMainCategory={defaultMainCategory}
                        defaultSubcategory={defaultSubcategory}
                        disableMainCategory={disableMainCategory}
                    />
                </CModalBody>
                <CModalFooter>
                    <CButton color="secondary" onClick={handleModalClose}>
                        Cancel
                    </CButton>
                    <CButton
                        color="primary"
                        onClick={handleAttach}
                        disabled={selectedDocuments.length === 0}
                    >
                        Attach Selected Documents ({selectedDocuments.length})
                    </CButton>
                </CModalFooter>
            </CModal>
        </>
    );
}
