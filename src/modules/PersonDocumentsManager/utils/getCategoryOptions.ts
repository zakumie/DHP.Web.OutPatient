import { Reference } from "../../../services/ReferenceService";
import configData from "../../../config.json";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

export const getReferenceCategories = (references: Reference[]): Reference[] => references.filter(ref => ref.type === configData.REFERENCE_TYPES.DOCUMENT_CATEGORY);

export function getCategoryOptions(references: Reference[]): Option[] {
    const personIdCardRefs = getReferenceCategories(references);

    // Create a map for quick lookup
    const refMap = new Map<number, Reference>();
    personIdCardRefs.forEach(ref => {
        refMap.set(ref.id, ref);
    });

    // Build the nested structure recursively
    const buildCategory = (ref: Reference): Option => {
        // Find children of this reference
        const children = personIdCardRefs.filter(child => child.parentid === ref.id);

        return {
            label: ref.value,
            options: children
                .sort((a, b) => (a.orderby || 0) - (b.orderby || 0))
                .map(child => buildCategory(child)),
            order: ref.orderby || 0,
            text: ref.value,
            value: ref.id.toString(),
        };
    };

    // Find root categories (those without parentid or with parentid not in our set)
    const rootCategories = personIdCardRefs.filter(ref =>
        !ref.parentid || !refMap.has(ref.parentid)
    );

    // Build and sort root categories
    return rootCategories
        .sort((a, b) => (a.orderby || 0) - (b.orderby || 0))
        .map(root => buildCategory(root));
}