import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

/**
 * Recursively searches through a nested Option[] structure to find a category by its reference ID
 */
export function getCategoryNameByRefId(
    categories: Option[], 
    refId: string | number, 
    showFullPath: boolean = false,
    delimiter: string = " / "
): string {
    const searchId = refId.toString();
    
    const findCategoryRecursive = (
        options: Option[], 
        currentPath: string[] = []
    ): { name: string; path: string[] } | null => {
        for (const option of options) {
            const newPath = [...currentPath, option.text];
            
            // Check if current option matches the reference ID
            if (option.value.toString() === searchId) {
                return { 
                    name: option.text,
                    path: newPath
                };
            }
            
            // If this option has nested options, search recursively
            if (option.options && Array.isArray(option.options)) {
                const found = findCategoryRecursive(option.options, newPath);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    };
    
    const result = findCategoryRecursive(categories);
    
    if (result) {
        return showFullPath ? result.path.join(delimiter) : result.name;
    }
    
    return `Category ${refId}`;
}
