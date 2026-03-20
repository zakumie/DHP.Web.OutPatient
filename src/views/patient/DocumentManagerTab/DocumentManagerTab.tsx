import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CRow, CCol, CCard, CCardBody } from '@coreui/react-pro';
import { PersonModel } from "../../../services/PersonService";
import { DocumentList } from '../../../modules/PersonDocumentsManager/components/DocumentList';
import { AddDocumentButton } from '../../../modules/PersonDocumentsManager/components/AddDocumentButton';
import { HasUserPermission } from '../../../helpers/GlobalHelper';
import { useGlobalContext } from '../../../hooks/useCustomContexts';
import configData from '../../../config.json';
import { fetchPersonDocuments } from '../../../reducers/personDocuments/personDocumentActions';
import { 
    selectPersonDocumentsByPatientId, 
    selectPersonDocumentsLoadingByPatientId,
    selectPersonDocumentsErrorByPatientId 
} from '../../../reducers/personDocuments/personDocumentSelectors';
import { RootState } from '../../../reducers';

interface DocumentManagerTabProps {
    patient: PersonModel;
}

export function DocumentManagerTab({
    patient,
}: DocumentManagerTabProps) {
    const dispatch = useDispatch();
    const globalInfo = useGlobalContext();
    const view = HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions);
    const edit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions);
    
    const documents = useSelector((state: RootState) => selectPersonDocumentsByPatientId(state, patient.id));
    const isLoading = useSelector((state: RootState) => selectPersonDocumentsLoadingByPatientId(state, patient.id));
    const error = useSelector((state: RootState) => selectPersonDocumentsErrorByPatientId(state, patient.id));

    useEffect(() => {
        if (patient.id) {
            dispatch(fetchPersonDocuments(patient.id) as any);
        }
    }, [dispatch, patient.id]);

    const handleDocumentRefresh = () => {
        dispatch(fetchPersonDocuments(patient.id) as any);
    };

    return (
        <>
            <CCard className="mh30rem">
                {
                    edit &&
                    <CRow className="header-add-new mb-3">
                        <CCol xs="auto" className="ms-auto">
                            <AddDocumentButton
                                patientId={patient.id}
                                onSave={handleDocumentRefresh}
                            />
                        </CCol>
                    </CRow>
                }

                <CCardBody className="app-card-body">
                    {
                        (view || edit) &&
                        <DocumentList
                            isLoading={isLoading}
                            documents={documents}
                            patientId={patient.id}
                            onEditDocument={handleDocumentRefresh}
                            onDeleteDocument={handleDocumentRefresh}
                            error={error}
                            onRetry={handleDocumentRefresh}
                        />
                    }
                </CCardBody>
            </CCard>
        </>
    );
}