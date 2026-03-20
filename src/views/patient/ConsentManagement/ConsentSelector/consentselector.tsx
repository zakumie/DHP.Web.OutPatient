import { useCallback } from 'react';
import { CMultiSelect } from '@coreui/react-pro';
import { useDocumentsCategories } from 'modules/PersonDocumentsManager/hooks/useDocumentsCategories';
import { getSubcategoryOptions } from 'modules/PersonDocumentsManager/utils';
import configData from 'config.json';
import { NO_CATEGORY_SELECTED } from 'modules/PersonDocumentsManager/types';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

type ConsentDropdownProps = {
    onSelectItem: (id: number) => void;
}

export default function ConsentDropdown(props: ConsentDropdownProps) {
    const { categories, isLoading: isCategoriesLoading } = useDocumentsCategories();
    const subcategoryOptions = getSubcategoryOptions(categories, configData.CONSENTS_ROOT, NO_CATEGORY_SELECTED);

    const handleSelected = useCallback((selection: Option[]) => {
        const selected = parseInt(selection[0]?.value as string);
        if (!isNaN(selected)) {
            props.onSelectItem(selected);
        }
    }, []);
    return (
        <CMultiSelect
            options={subcategoryOptions}
            key={JSON.stringify(subcategoryOptions)}
            optionsStyle='text'
            optionsMaxHeight={300}
            onChange={handleSelected}
            placeholder="Select Consent Type ..."
            multiple={false}
            search={true}
            disabled={isCategoriesLoading}
            selectionType="text"
        />
    );
}
