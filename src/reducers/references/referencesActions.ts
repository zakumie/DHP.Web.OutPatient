import { Reference } from '../../services/ReferenceService';
import { ReferencesActionType } from './referencesActionTypes';

export interface FetchReferencesStartAction {
    type: ReferencesActionType.FetchReferencesStart;
}

export interface FetchReferencesSuccessAction {
    type: ReferencesActionType.FetchReferencesSuccess;
    payload: Reference[];
}

export interface FetchReferencesFailureAction {
    type: ReferencesActionType.FetchReferencesFailure;
    payload: string;
}

export interface ClearErrorAction {
    type: ReferencesActionType.ClearError;
}

export interface ResetAction {
    type: ReferencesActionType.Reset;
}

export type ReferencesAction = 
    | FetchReferencesStartAction
    | FetchReferencesSuccessAction
    | FetchReferencesFailureAction
    | ClearErrorAction
    | ResetAction;

// Action creators
export const fetchReferencesStart = (): FetchReferencesStartAction => ({
    type: ReferencesActionType.FetchReferencesStart
});

export const fetchReferencesSuccess = (references: Reference[]): FetchReferencesSuccessAction => ({
    type: ReferencesActionType.FetchReferencesSuccess,
    payload: references
});

export const fetchReferencesFailure = (error: string): FetchReferencesFailureAction => ({
    type: ReferencesActionType.FetchReferencesFailure,
    payload: error
});

export const clearError = (): ClearErrorAction => ({
    type: ReferencesActionType.ClearError
});

export const reset = (): ResetAction => ({
    type: ReferencesActionType.Reset
});
