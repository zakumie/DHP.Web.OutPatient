import { RootState } from '../index';
import { PersonDocument } from '../../services/PersonDocumentService';

export const selectPersonDocumentsByPatientId = (state: RootState, patientId: string): PersonDocument[] => {
    return state.personDocumentsState.documents[patientId] || [];
};

export const selectPersonDocumentsLoadingByPatientId = (state: RootState, patientId: string): boolean => {
    return state.personDocumentsState.loading[patientId] || false;
};

export const selectPersonDocumentsErrorByPatientId = (state: RootState, patientId: string): string | null => {
    return state.personDocumentsState.error[patientId] || null;
};
