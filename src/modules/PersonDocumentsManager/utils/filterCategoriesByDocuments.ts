import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { PersonDocument } from "../../../services/PersonDocumentService";

/**
 * Filters categories to only include those that have associated documents
 */
export function filterCategoriesByDocuments(categories: Option[], documents: PersonDocument[]): Option[] {
    if (!documents.length) {
        return [];
    }

    // Build a set of all document category IDs
    const documentCategoryIds = new Set<string>();
    documents.forEach(doc => {
        documentCategoryIds.add(doc.documentCategoryRefId.toString());
    });

    // Function to check if a category or any of its subcategories has documents
    const categoryHasDocuments = (category: Option): boolean => {
        // Check if this exact category has documents
        if (documentCategoryIds.has(category.value.toString())) {
            return true;
        }

        // Check if any subcategories have documents
        if (category.options && category.options.length) {
            return category.options.some(subcategory => categoryHasDocuments(subcategory));
        }

        return false;
    };

    // Filter categories recursively
    const filterCategoriesRecursively = (options: Option[]): Option[] => {
        return options
            .filter(category => categoryHasDocuments(category))
            .map(category => {
                // If it has subcategories, filter those too
                if (category.options && category.options.length) {
                    return {
                        ...category,
                        options: filterCategoriesRecursively(category.options)
                    };
                }
                return category;
            });
    };

    return filterCategoriesRecursively(categories);
}
