import { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useReferences } from '../../../hooks/useReferences';
import { selectReferencesByType } from '../../../reducers/references';
import { getCategoryOptions } from "../utils/getCategoryOptions";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import configData from "../../../config.json";

interface UseDocumentsCategoriesReturn {
    categories: Option[];
    isLoading: boolean;
}

export function useDocumentsCategories(): UseDocumentsCategoriesReturn {
    const { fetchReferences, loading: referencesLoading } = useReferences();
    const documentCategories = useSelector(selectReferencesByType(configData.REFERENCE_TYPES.DOCUMENT_CATEGORY));
    
    const categories = useMemo(() => {
        return getCategoryOptions(documentCategories);
    }, [documentCategories]);

    useEffect(() => {
        fetchReferences();
    }, [fetchReferences]);

    return {
        categories,
        isLoading: referencesLoading,
    };
}
