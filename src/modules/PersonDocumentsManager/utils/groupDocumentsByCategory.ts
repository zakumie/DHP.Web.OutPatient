import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { getCategoryNameByRefId } from './getCategoryNameByRefId';
import { PersonDocument } from "../../../services/PersonDocumentService";

/**
 * Groups documents by their document category, maintaining category order
 */
export const groupDocumentsByCategory = (
    documents: PersonDocument[],
    categories: Option[],
    showFullPath: boolean = true,
    delimiter: string = " / "
): Record<string, PersonDocument[]> => {
    // First, group documents by category
    const groups = documents.reduce((acc, doc) => {
        const categoryName = getCategoryNameByRefId(
            categories,
            doc.documentCategoryRefId,
            showFullPath,
            delimiter,
        ) || `Category #${doc.documentCategoryRefId}`;

        if (!acc[categoryName]) {
            acc[categoryName] = [];
        }
        acc[categoryName].push(doc);
        return acc;
    }, {} as Record<string, PersonDocument[]>);

    // Create a mapping of category ID to order for sorting
    const categoryOrderMap = new Map<string, number>();

    function buildCategoryOrder(options: Option[], baseOrder: number = 0): number {
        let currentOrder = baseOrder;
        for (const option of options) {
            categoryOrderMap.set(option.value.toString(), currentOrder++);
            if (option.options && option.options.length > 0) {
                currentOrder = buildCategoryOrder(option.options, currentOrder);
            }
        }
        return currentOrder;
    }

    buildCategoryOrder(categories);

    // Sort documents within each group by category order
    Object.keys(groups).forEach(categoryName => {
        groups[categoryName].sort((a, b) => {
            const orderA = categoryOrderMap.get(a.documentCategoryRefId.toString()) ?? 999999;
            const orderB = categoryOrderMap.get(b.documentCategoryRefId.toString()) ?? 999999;
            return orderA - orderB;
        });
    });

    // Return groups in category order
    const orderedGroups: Record<string, PersonDocument[]> = {};

    // Get all category names in order
    const orderedCategoryNames: string[] = [];

    function collectCategoryNames(options: Option[]) {
        for (const option of options) {
            const categoryName = getCategoryNameByRefId(
                categories,
                option.value,
                showFullPath,
                delimiter,
            );
            if (categoryName && groups[categoryName]) {
                orderedCategoryNames.push(categoryName);
            }
            if (option.options && option.options.length > 0) {
                collectCategoryNames(option.options);
            }
        }
    }

    collectCategoryNames(categories);

    // Build ordered groups object
    orderedCategoryNames.forEach(categoryName => {
        if (groups[categoryName]) {
            orderedGroups[categoryName] = groups[categoryName];
        }
    });

    // Add any remaining groups that weren't found in categories (fallback)
    Object.keys(groups).forEach(categoryName => {
        if (!orderedGroups[categoryName]) {
            orderedGroups[categoryName] = groups[categoryName];
        }
    });

    return orderedGroups;
};
