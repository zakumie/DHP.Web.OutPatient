import { PersonDocument } from '../../services/PersonDocumentService';

export interface PersonDocumentsState {
    documents: Record<string, PersonDocument[]>; // keyed by patientId
    loading: Record<string, boolean>; // keyed by patientId
    error: Record<string, string | null>; // keyed by patientId
}

export const PERSON_DOCUMENTS_ACTIONS = {
    FETCH_PERSON_DOCUMENTS_START: 'FETCH_PERSON_DOCUMENTS_START',
    FETCH_PERSON_DOCUMENTS_SUCCESS: 'FETCH_PERSON_DOCUMENTS_SUCCESS',
    FETCH_PERSON_DOCUMENTS_ERROR: 'FETCH_PERSON_DOCUMENTS_ERROR',
} as const;

export interface FetchPersonDocumentsStartAction {
    type: typeof PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_START;
    payload: { patientId: string };
}

export interface FetchPersonDocumentsSuccessAction {
    type: typeof PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_SUCCESS;
    payload: { patientId: string; documents: PersonDocument[] };
}

export interface FetchPersonDocumentsErrorAction {
    type: typeof PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_ERROR;
    payload: { patientId: string; error: string };
}

export type PersonDocumentsAction = 
    | FetchPersonDocumentsStartAction 
    | FetchPersonDocumentsSuccessAction 
    | FetchPersonDocumentsErrorAction;
