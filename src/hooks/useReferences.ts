import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReferences } from '../reducers/references';
import { 
    selectReferences, 
    selectReferencesLoading, 
    selectReferencesLoaded,
    selectReferencesError,
    selectReferencesHasData,
    selectReferencesIsEmpty,
    selectReferencesHasError
} from '../reducers/references';

interface UseReferencesOptions {
    autoFetch?: boolean;
}

export const useReferences = (options: UseReferencesOptions = {}) => {
    const { autoFetch = false } = options;
    const dispatch = useDispatch();
    const references = useSelector(selectReferences);
    const loading = useSelector(selectReferencesLoading);
    const loaded = useSelector(selectReferencesLoaded);
    const error = useSelector(selectReferencesError);
    const hasData = useSelector(selectReferencesHasData);
    const isEmpty = useSelector(selectReferencesIsEmpty);
    const hasError = useSelector(selectReferencesHasError);

    const fetchReferencesData = useCallback(async () => {
        await (dispatch as any)(fetchReferences());
    }, [dispatch]);

    useEffect(() => {
        if (autoFetch && !loaded) {
            fetchReferencesData();
        }
    }, [autoFetch, loaded, fetchReferencesData]);

    return {
        references,
        loading,
        loaded,
        error,
        fetchReferences: fetchReferencesData,
        hasData,
        isEmpty,
        hasError
    };
};
