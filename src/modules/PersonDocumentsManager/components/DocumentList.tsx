import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { CRow, CCol, CFormSelect, CMultiSelect, CSpinner, CAlert, CButton } from '@coreui/react-pro';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import CIcon from '@coreui/icons-react';
import { cilReload } from '@coreui/icons';
import { ALL_CATEGORIES, NO_CATEGORY_SELECTED } from '../types';
import { DocumentCard } from './DocumentCard/DocumentCard';
import { getSubcategoryOptions } from '../utils/getSubcategoryOptions';
import { filterDocuments } from '../utils/filterDocuments';
import { groupDocumentsByCategory } from '../utils/groupDocumentsByCategory';
import { filterCategoriesByDocuments } from '../utils/filterCategoriesByDocuments';
import { PersonDocument } from "../../../services/PersonDocumentService";
import { useDocumentsCategories } from '../hooks/useDocumentsCategories';

interface DocumentListProps {
    isLoading: boolean;
    documents: PersonDocument[];
    patientId: string;
    onEditDocument: (document: PersonDocument) => void;
    onDeleteDocument: () => void;
    error?: string | null;
    onRetry?: () => void;
    selectionMode?: boolean;
    selectedDocuments?: PersonDocument[];
    onSelectionChange?: (selectedDocuments: PersonDocument[]) => void;
    defaultMainCategory?: number;
    defaultSubcategory?: number;
    disableMainCategory?: boolean;
}

export function DocumentList({
    isLoading,
    documents,
    patientId,
    onEditDocument,
    onDeleteDocument,
    error,
    onRetry,
    selectionMode = false,
    selectedDocuments = [],
    onSelectionChange,
    defaultMainCategory,
    defaultSubcategory,
    disableMainCategory = false,
}: DocumentListProps) {
    const [selectedMainCategory, setSelectedMainCategory] = useState<number>(defaultMainCategory ?? NO_CATEGORY_SELECTED);
    const [selectedSubcategory, setSelectedSubcategory] = useState<number>(defaultSubcategory ?? NO_CATEGORY_SELECTED);
    const { categories, isLoading: isCategoriesLoading } = useDocumentsCategories();

    const availableCategories = useMemo(() => 
        filterCategoriesByDocuments(categories, documents), 
        [categories, documents]
    );

    const subcategoryOptions = useMemo(() => 
        getSubcategoryOptions(availableCategories, selectedMainCategory, selectedSubcategory),
        [availableCategories, selectedMainCategory, selectedSubcategory]
    );

    const filteredDocuments = useMemo(() => 
        filterDocuments(documents, categories, selectedMainCategory, selectedSubcategory),
        [documents, categories, selectedMainCategory, selectedSubcategory]
    );

    const groupedDocuments = useMemo(() => 
        groupDocumentsByCategory(filteredDocuments, categories),
        [filteredDocuments, categories]
    );

    const mainCategoryOptions = useMemo(() => [
        { label: ALL_CATEGORIES, value: NO_CATEGORY_SELECTED.toString() },
        ...availableCategories.map(cat => ({ label: cat.text, value: cat.value.toString() }))
    ], [availableCategories]);

    const subcategorySelectOptions = useMemo(() => [
        { label: ALL_CATEGORIES, text: ALL_CATEGORIES, value: NO_CATEGORY_SELECTED.toString() },
        ...subcategoryOptions
    ], [subcategoryOptions]);

    const handleSubcategoryChange = useCallback((selected: Option[]) => {
        // Only allow single selection - take the first selected option
        const selectedOption = selected.length > 0 ? selected[0] : null;
        setSelectedSubcategory(selectedOption ? parseInt(selectedOption.value.toString()) : NO_CATEGORY_SELECTED);
    }, []);

    const handleMainCategoryChange = useCallback((category: string) => {
        const categoryValue = category === NO_CATEGORY_SELECTED.toString() ? NO_CATEGORY_SELECTED : parseInt(category);
        setSelectedMainCategory(categoryValue);
        setSelectedSubcategory(NO_CATEGORY_SELECTED); // Reset subcategory when main category changes
    }, []);

    const handleDocumentSelectionChange = useCallback((documentId: string, isSelected: boolean) => {
        if (!onSelectionChange) return;

        const document = documents.find(doc => doc.id === documentId);
        if (!document) return;

        let newSelectedDocuments: PersonDocument[];
        if (isSelected) {
            newSelectedDocuments = [...selectedDocuments, document];
        } else {
            newSelectedDocuments = selectedDocuments.filter(doc => doc.id !== documentId);
        }
        
        onSelectionChange(newSelectedDocuments);
    }, [documents, selectedDocuments, onSelectionChange]);

    const isFiltersDisabled = useMemo(() => 
        isLoading || isCategoriesLoading || availableCategories.length === 0,
        [isLoading, isCategoriesLoading, availableCategories.length]
    );

    const isSubcategoryDisabled = useMemo(() => 
        isFiltersDisabled || !selectedMainCategory || subcategoryOptions.length === 0,
        [isFiltersDisabled, selectedMainCategory, subcategoryOptions.length]
    );

    // Effect hooks should come after memoized values
    useEffect(() => {
        setSelectedMainCategory(defaultMainCategory ?? NO_CATEGORY_SELECTED);
    }, [defaultMainCategory]);

    useEffect(() => {
        setSelectedSubcategory(defaultSubcategory ?? NO_CATEGORY_SELECTED);
    }, [defaultSubcategory]);

    const filterControls = useMemo(() => (
        <CRow className="mb-4">
            <CCol xxl={4} lg={6}>
                <CFormSelect
                    value={selectedMainCategory}
                    onChange={(e) => handleMainCategoryChange(e.target.value)}
                    options={mainCategoryOptions}
                    disabled={isFiltersDisabled || disableMainCategory}
                />
            </CCol>
            <CCol xxl={4} lg={6}>
                <CMultiSelect
                    options={subcategorySelectOptions}
                    key={JSON.stringify(subcategoryOptions)}
                    optionsStyle='text'
                    optionsMaxHeight={300}
                    onChange={handleSubcategoryChange}
                    placeholder="Select Subcategory"
                    multiple={false}
                    search={true}
                    disabled={isSubcategoryDisabled}
                    selectionType="text"
                />
            </CCol>
        </CRow>
    ), [
        selectedMainCategory,
        handleMainCategoryChange,
        mainCategoryOptions,
        isFiltersDisabled,
        disableMainCategory,
        subcategorySelectOptions,
        handleSubcategoryChange,
        isSubcategoryDisabled,
    ]);

    if (isLoading || isCategoriesLoading) {
        return (
            <div className="text-center py-5">
                <CSpinner color="primary" />
                <p className="mt-3">{isCategoriesLoading ? 'Loading categories...' : 'Loading documents...'}</p>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <CAlert color="danger" dismissible className="mb-4">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <strong>Error loading documents:</strong> {error}
                        </div>
                        {onRetry && (
                            <CButton 
                                color="danger" 
                                variant="outline" 
                                size="sm"
                                onClick={onRetry}
                                disabled={isLoading}
                            >
                                <CIcon icon={cilReload} className="me-1" />
                                Retry
                            </CButton>
                        )}
                    </div>
                </CAlert>
                <div className="text-center text-muted py-5">
                    <h5>Unable to load documents</h5>
                    <p>Please try again or contact support if the problem persists.</p>
                </div>
            </div>
        );
    }

    if (Object.keys(groupedDocuments).length === 0) {
        return (
            <div>
                {filterControls}
                <div className="text-center text-muted py-5">
                    <h5>No documents found</h5>
                    <p>Try adjusting your filter criteria or add new documents.</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {filterControls}
            {Object.entries(groupedDocuments).map(([categoryName, categoryDocuments]) => (
                <div key={categoryName} className="mb-4">
                    <h4 className="mb-3">{categoryName}</h4>
                    <CRow>
                        {categoryDocuments.map(document => (
                            <CCol md={6} key={document.id} className="mb-3">
                                <DocumentCard
                                    document={document}
                                    categories={categories}
                                    patientId={patientId}
                                    onEdit={() => onEditDocument(document)}
                                    onDelete={() => onDeleteDocument()}
                                    selectionMode={selectionMode}
                                    isSelected={selectedDocuments.some(selected => selected.id === document.id)}
                                    onSelectionChange={handleDocumentSelectionChange}
                                />
                            </CCol>
                        ))}
                    </CRow>
                </div>
            ))}
        </div>
    );
}