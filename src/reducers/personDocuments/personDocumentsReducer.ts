import {
    PersonDocumentsState,
    PersonDocumentsAction,
    PERSON_DOCUMENTS_ACTIONS,
} from './personDocumentTypes';

const initialState: PersonDocumentsState = {
    documents: {},
    loading: {},
    error: {},
};

export const personDocumentsReducer = (
    state: PersonDocumentsState = initialState,
    action: PersonDocumentsAction
): PersonDocumentsState => {
    switch (action.type) {
        case PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_START:
            return {
                ...state,
                loading: {
                    ...state.loading,
                    [action.payload.patientId]: true,
                },
                error: {
                    ...state.error,
                    [action.payload.patientId]: null,
                },
            };

        case PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_SUCCESS:
            return {
                ...state,
                documents: {
                    ...state.documents,
                    [action.payload.patientId]: action.payload.documents,
                },
                loading: {
                    ...state.loading,
                    [action.payload.patientId]: false,
                },
                error: {
                    ...state.error,
                    [action.payload.patientId]: null,
                },
            };

        case PERSON_DOCUMENTS_ACTIONS.FETCH_PERSON_DOCUMENTS_ERROR:
            return {
                ...state,
                loading: {
                    ...state.loading,
                    [action.payload.patientId]: false,
                },
                error: {
                    ...state.error,
                    [action.payload.patientId]: action.payload.error,
                },
            };

        default:
            return state;
    }
};
