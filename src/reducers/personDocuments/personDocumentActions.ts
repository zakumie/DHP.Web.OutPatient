import { ThunkAction } from 'redux-thunk';
import { RootState } from '../index';
import PersonDocumentService, { PersonDocument } from '../../services/PersonDocumentService';
import {
    PERSON_DOCUMENTS_ACTIONS,
    PersonDocumentsAction,
    FetchPersonDocumentsStartAction,
    FetchPersonDocumentsSuccessAction,
    FetchPersonDocumentsErrorAction,
} from './personDocumentTypes';

export type PersonDocumentsThunk = ThunkAction<Promise<void>, RootState, unknown, PersonDocumentsAction>;

// Action creators
export const fetchPersonDocumentsStart = (patientId: string): FetchPersonDocumentsStartAction => ({
    type: PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_START,
    payload: { patientId },
});

export const fetchPersonDocumentsSuccess = (patientId: string, documents: PersonDocument[]): FetchPersonDocumentsSuccessAction => ({
    type: PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_SUCCESS,
    payload: { patientId, documents },
});

export const fetchPersonDocumentsError = (patientId: string, error: string): FetchPersonDocumentsErrorAction => ({
    type: PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_ERROR,
    payload: { patientId, error },
});

export const fetchPersonDocuments = (patientId: string): PersonDocumentsThunk => async (dispatch) => {
    dispatch(fetchPersonDocumentsStart(patientId));
    
    try {
        const personDocumentService = new PersonDocumentService();
        const documents = await personDocumentService.getDocumentsByPerson(patientId);
        dispatch(fetchPersonDocumentsSuccess(patientId, documents));
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch person documents';
        dispatch(fetchPersonDocumentsError(patientId, errorMessage));
    }
};

export const refreshPersonDocuments = (patientId: string): PersonDocumentsThunk => fetchPersonDocuments(patientId);
