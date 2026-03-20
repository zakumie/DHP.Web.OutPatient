import { useEffect, useRef } from 'react';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { CMultiSelect } from "@coreui/react-pro";
import { t } from "i18next";
import { sortByString } from "modules/table-sorting/sorting";
import { TSortOrder } from 'modules/table-sorting/useSortingByColumn';

interface MultiSelectProps {
    autoFocusSearch: boolean,
    className: string,
    id: string,
    key?: string | number | null | undefined,
    onChange: any,
    placeholder?: string,
    options: Option[],
    selectionType?: 'counter' | 'tags' | 'text';
    sortOrder?: TSortOrder;
    isAutoSubmit?: boolean
}

const CSS_CLASSES = {
    MULTI_SELECT: 'multi-select',
    FORM_MULTI_SELECT_TAG_DELETE: '.form-multi-select-tag-delete',
    FORM_MULTI_SELECT_SEARCH: 'form-multi-select-search'
} as const;

const MultiSelect = ({autoFocusSearch, className, id, key, onChange, placeholder, options, selectionType, sortOrder = 'asc', isAutoSubmit = false}: MultiSelectProps) =>{
    if(selectionType === undefined){
        selectionType = 'tags';
    }
    const multiSelectRef = useRef<HTMLDivElement>(null);
    useEffect(() => {        
        const classToQuery = className.split(' ').map((value, index) => (index === 0 ? `.${value}` : value)).join('.');
        if (document.querySelector(classToQuery)) {
            
            //Prevent auto submit            
            if (!isAutoSubmit) {
                const rootEl = multiSelectRef.current;
                const buttons = rootEl?.querySelectorAll(CSS_CLASSES.FORM_MULTI_SELECT_TAG_DELETE);
                buttons?.forEach((btn) => {
                    (btn as HTMLButtonElement).type = 'button';
                });
            }

            const multiSelectElement = document.querySelector(classToQuery) as HTMLDivElement;
            if (multiSelectElement.getElementsByClassName(CSS_CLASSES.FORM_MULTI_SELECT_SEARCH).length > 0){
                const searchInput = multiSelectElement.getElementsByClassName(CSS_CLASSES.FORM_MULTI_SELECT_SEARCH)[0] as HTMLInputElement;
                
                // Display placeholder when input have value
                if(selectionType === 'tags' && searchInput !== undefined)
                    searchInput.setAttribute("placeholder", t("search.texts.searchtext"));
            
                // Prevent enter, because enter will clear previous value
                searchInput.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation()
                    }
                });

                // Auto focus whenever select new value
                if(autoFocusSearch && searchInput !== undefined){
                    multiSelectElement.addEventListener("click", () => {
                        searchInput.focus();
                    });
                }
            }            
        }
    });

    return (
        <CMultiSelect 
            ref={multiSelectRef} className={`${CSS_CLASSES.MULTI_SELECT} ${className}`} 
            onChange={onChange} 
            id={id} 
            key={key} 
            options={sortByString<Option>(options, 'text', sortOrder)} 
            selectionType={selectionType} 
            placeholder={placeholder ?? t('global.multiselect.placeholder')}            
            />
    )
}

export default MultiSelect