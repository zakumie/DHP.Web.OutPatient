import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { NO_CATEGORY_SELECTED } from '../types';

/**
 * Recursively finds the main category that contains the specified subcategory
 */
export function findMainCategoryForSubcategory(
    categories: Option[], 
    subcategoryId: string | number
): number {
    const subcategoryIdStr = subcategoryId.toString();

    function searchRecursively(options: Option[], mainCategoryId: number): number | null {
        for (const option of options) {
            // Check if this option matches our target subcategory
            if (option.value.toString() === subcategoryIdStr) {
                return mainCategoryId;
            }
            
            // If this option has nested options, search them recursively
            if (Array.isArray(option.options) && option.options.length > 0) {
                const result = searchRecursively(option.options, mainCategoryId);
                if (result) {
                    return result;
                }
            }
        }
        return null;
    }

    // Search through each top-level category
    for (const category of categories) {
        if (Array.isArray(category.options) && category.options.length > 0) {
            const result = searchRecursively(category.options, parseInt(category.value.toString()));
            if (result) {
                return result;
            }
        }
    }
    
    return NO_CATEGORY_SELECTED;
}