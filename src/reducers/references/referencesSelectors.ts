import { RootState } from '../index';

// Basic selectors
export const selectReferences = (state: RootState) => state.references.data;
export const selectReferencesLoading = (state: RootState) => state.references.loading;
export const selectReferencesLoaded = (state: RootState) => state.references.loaded;
export const selectReferencesError = (state: RootState) => state.references.error;

// Computed selectors
export const selectReferencesHasData = (state: RootState) => state.references.data.length > 0;
export const selectReferencesIsEmpty = (state: RootState) => state.references.loaded && state.references.data.length === 0;
export const selectReferencesHasError = (state: RootState) => !!state.references.error;

// Selector for getting references by type - now with type safety
export const selectReferencesByType = (type: string) => (state: RootState) =>
    state.references.data.filter(ref => ref.type === type);
