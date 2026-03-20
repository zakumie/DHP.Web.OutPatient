import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { PersonDocument } from "../../../services/PersonDocumentService";

export function filterDocuments(
    documents: PersonDocument[],
    categories: Option[], 
    selectedMainCategory: number, 
    selectedSubcategory: number,
): PersonDocument[] {
    if (!selectedMainCategory) {
        return documents;
    }

    const getAllNestedCategoryIds = (categoryId: number): Set<number> => {
        const categoryIds = new Set<number>([categoryId]);
          const findCategoryRecursive = (options: Option[], id: number): Option | undefined => {
            for (const option of options) {
                if (option.value.toString() === id.toString()) {
                    return option;
                }
                if (option.options) {
                    const found = findCategoryRecursive(option.options, id);
                    if (found) return found;
                }
            }
            return undefined;
        };

        const collectAllDescendants = (category: Option): void => {
            if (category.options && Array.isArray(category.options)) {
                category.options.forEach(child => {
                    const childId = parseInt(child.value.toString());
                    categoryIds.add(childId);
                    collectAllDescendants(child);
                });
            }
        };

        const targetCategory = findCategoryRecursive(categories, categoryId);
        if (targetCategory) {
            collectAllDescendants(targetCategory);
        }

        return categoryIds;
    };

    const relevantCategoryIds = selectedSubcategory 
        ? getAllNestedCategoryIds(selectedSubcategory)
        : getAllNestedCategoryIds(selectedMainCategory);
        
    return documents.filter(doc => {
        const docCategoryId = doc.documentCategoryRefId;
        return relevantCategoryIds.has(docCategoryId);
    });
}