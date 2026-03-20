import { Reference } from '../../services/ReferenceService';
import { ReferencesAction } from './referencesActions';
import { ReferencesActionType } from './referencesActionTypes';

export interface ReferencesState {
    data: Reference[];
    loading: boolean;
    loaded: boolean;
    error: string | null;
}

const initialState: ReferencesState = {
    data: [],
    loading: false,
    loaded: false,
    error: null
};

export const referencesReducer = (
    state: ReferencesState = initialState,
    action: ReferencesAction
): ReferencesState => {
    switch (action.type) {
        case ReferencesActionType.FetchReferencesStart:
            return {
                ...state,
                loading: true,
                error: null
            };

        case ReferencesActionType.FetchReferencesSuccess:
            return {
                ...state,
                loading: false,
                loaded: true,
                data: action.payload,
                error: null
            };

        case ReferencesActionType.FetchReferencesFailure:
            return {
                ...state,
                loading: false,
                loaded: false,
                error: action.payload
            };

        case ReferencesActionType.ClearError:
            return {
                ...state,
                error: null
            };

        case ReferencesActionType.Reset:
            return { ...initialState };

        default:
            return state;
    }
};
