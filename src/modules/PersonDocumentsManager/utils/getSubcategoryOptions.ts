import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

/**
 * Generates subcategory options for a given main category
 * @param categories - The complete categories array
 * @param selectedMainCategory - The selected main category value
 * @param selectedSubcategory - The currently selected subcategory (optional, for marking as selected)
 * @returns Array of subcategory options formatted for CMultiSelect
 */
export function getSubcategoryOptions(
    categories: Option[], 
    selectedMainCategory: number, 
    selectedSubcategory?: number
): Option[] {
    const selectedCategory = categories.find(cat => cat.value.toString() === selectedMainCategory.toString());
    const subcategoryOptions: Option[] = [];
    
    if (selectedCategory && selectedCategory.options) {
        selectedCategory.options.forEach(secondLevel => {
            if (secondLevel.options && secondLevel.options.length > 0) {
                // Second level has children - use as group
                subcategoryOptions.push({
                    label: secondLevel.text,
                    text: secondLevel.text,
                    value: '', // Group header has no value
                    options: secondLevel.options.map(thirdLevel => ({
                        label: thirdLevel.text,
                        text: thirdLevel.text,
                        value: thirdLevel.value,
                        selected: selectedSubcategory === parseInt(thirdLevel.value.toString())
                    }))
                });
            } else {
                // Second level has no children - direct option
                subcategoryOptions.push({
                    label: secondLevel.text,
                    text: secondLevel.text,
                    value: secondLevel.value,
                    selected: selectedSubcategory === parseInt(secondLevel.value.toString())
                });
            }
        });
    }
    
    return subcategoryOptions;
}