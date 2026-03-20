import { Dispatch } from 'redux';
import { RootState } from '../index';
import ReferenceService from '../../services/ReferenceService';
import {
    fetchReferencesStart,
    fetchReferencesSuccess,
    fetchReferencesFailure,
    ReferencesAction
} from './referencesActions';

// Store for in-flight requests to prevent duplicate calls
let referencesPromise: Promise<void> | null = null;

export function fetchReferences () {
    return async (dispatch: Dispatch<ReferencesAction>, getState: () => RootState): Promise<void> => {
        const state = getState();
        const referencesState = state.references;

        // Check if data is already loaded (let localStorage handle caching)
        if (referencesState.loaded && referencesState.data.length > 0) {
            return;
        }

        // Check if already loading
        if (referencesState.loading) {
            // Wait for the existing request to complete
            if (referencesPromise) {
                await referencesPromise;
            }
            return;
        }

        // If there's already a request in flight, wait for it
        if (referencesPromise) {
            await referencesPromise;
            return;
        }

        // Create and store the promise to prevent duplicate requests
        referencesPromise = (async () => {
            try {
                dispatch(fetchReferencesStart());
                
                const referenceService = new ReferenceService();
                const references = await referenceService.GetReferences(true);
                
                dispatch(fetchReferencesSuccess(references));
            } catch (error: any) {
                const errorMessage = error?.message || 'Failed to fetch references';
                console.error('Error fetching references:', error);
                dispatch(fetchReferencesFailure(errorMessage));
                throw error;
            } finally {
                clearReferencesPromise();
            }
        })();

        await referencesPromise;
    };
}

// Helper function to clear the in-flight promise (useful for testing or manual reset)
export function clearReferencesPromise () {
    referencesPromise = null;
}
