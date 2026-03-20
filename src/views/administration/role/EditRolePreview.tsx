import { CFormLabel, CListGroup, CRow, CCol, CButton } from "@coreui/react-pro"
import { t } from "i18next"
import SortingIndicator from "modules/table-sorting/SortingIndicator"
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { useEffect, useMemo, useState } from "react";
import { sortByString } from "modules/table-sorting/sorting";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import CloseIcon from '@mui/icons-material/Close';
import configData from '../../../config.json'
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";

interface previewProps {
    selectedIds: string[],
    options: Option[],
    onPreviewChange: (selected: string[]) => void,
    isFeature?: boolean
}

interface previewOption extends Option {
    parent: string | null,
    parentId: string | null
}

export const EditRolePreview = ({ selectedIds, options, onPreviewChange, isFeature = false} : previewProps) => {

    const [selected, setSelected] = useState<string[]>(selectedIds);
    const [previewList, setPreviewList] = useState([] as previewOption[])
    const [flatOptions, setFlatOptions] = useState([] as Option[])
    const {sort, onSort} = useSortingByColumn({key: 'text', order: 'desc'});
    const globalInfo = useGlobalContext();
    const disableEdit = !HasUserPermission(configData.PERMISSIONS.EDIT_ROLE, globalInfo?.Permissions);

    useEffect(() => {
        const allOptions = flattenTree(options)
        setFlatOptions(allOptions)
    }, [options])
    
    useEffect(() => {
        setSelected(selectedIds)
    }, [selectedIds])

    useEffect(() => {
        const preview = flatOptions.filter(item => selected.includes(String(item.value)) && !item.options);
        setPreviewList(preview as previewOption[])
    }, [selected, flatOptions])

    const sortedItems = useMemo(() => {
        switch (sort.key) {
            case 'parent':
                return sortByString<previewOption>(previewList, 'parent', sort.order)
            case 'text':
            default:
                return sortByString<previewOption>(previewList, 'text', sort.order)
        }
    },[previewList, sort])


    function flattenTree(options: Option[], parent: Option | null = null): Option[] {
        let flatList: Option[] = [];
        options.forEach(option => {
            const node = {
                ...option,
                parent: parent ?( (t(`features.${parent.value}`, { defaultValue: "" })) || parent.text ) : null,
                parentId: parent ? parent.value : null
            };
            flatList.push(node);
            if (option.options && option.options.length > 0) {
                flatList = flatList.concat(flattenTree(option.options, option));
            }
        });
        return flatList;
    }

    const handleDelete = (item: previewOption) => {
        // if parent is deleted then remove all its selected children
        let updatedList = selected.filter(id => {
            return id !== item.value && !previewList.some(node => node.parentId === item.value && node.value === id);
        });
        if(item.parentId){ // child node
            // if last child node, then remove parent node
            const remainingChildren =  previewList.some(node => node.parentId === item.parentId && updatedList.includes(String(node.value)))
            if(!remainingChildren){
                updatedList = updatedList.filter(id => id !== item.parentId)
            }
        }
        
        setSelected(updatedList);
        onPreviewChange(updatedList);
    };

    return (
        <div className="multiselect-form-container">
            <CFormLabel className="col-form-label">{isFeature ? t('rolemanager.labels.selectedfeature') : t('rolemanager.labels.selectedpermission')}</CFormLabel>
            <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                <CRow>
                    <CCol
                        className="pt-2 pb-2 pad-left-20 chart-table-header" sm={6} md={6} xl={6}
                        onClick={() => onSort('parent')}
                    >
                        {t('rolemanager.labels.category')}
                        <SortingIndicator displayKey='parent' sort={sort}/>
                    </CCol>
                    <CCol
                        className="pt-2 pb-2 chart-table-header" sm={5} md={5} xl={5}
                        onClick={() => onSort('text')}
                    >
                        {isFeature ? t('rolemanager.labels.feature') : t('rolemanager.labels.permission')}
                        <SortingIndicator displayKey='text' sort={sort}/>
                    </CCol>
                    <CCol className="pt-2 pb-2 chart-table-header" xs={1} md={1}xl={1}>
                    </CCol>
                </CRow>
                {Boolean(previewList.length) && (
                    <div className='chart-table-scroll-wrapper w-100' style={{height: '300px'}}>
                        {sortedItems.map((item, i) => (
                            <CRow key={`option-${item.value}-${i}`} className="table-data-row">
                                <CCol
                                    className="pt-1 pb-1 pad-left-20 chart-table-body-no-bold"
                                    sm={6} 
                                    md={6} 
                                    xl={6}
                                    style={{fontStyle: "normal"}}
                                >
                                    {item.parent}
                                </CCol>
                                <CCol
                                    className="pt-1 pb-1 chart-table-body-no-bold"
                                    xs={5} 
                                    md={5} 
                                    xl={5}
                                    style={{fontStyle: "normal"}}
                                >
                                    {(t(`features.${item.value}`, { defaultValue: "" })) || item.text}
                                </CCol>
                                <CCol
                                    className="pt-1 pb-1 chart-table-body-no-bold"
                                    xs={1} 
                                    md={1} 
                                    xl={1} 
                                >
                                    { !disableEdit && 
                                        <CButton
                                            color='transparent'
                                            onClick={() => handleDelete(item)}
                                            className="p-0"
                                            style={{border: 'none', }}
                                        >
                                            <table>
                                                <tbody>
                                                    <tr>
                                                        <td>{<CloseIcon sx={{ color: "red", fontSize: '14px'}} />}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </CButton>
                                    }
                                </CCol>
                            </CRow>
                        ))}
                    </div>
                )}
            </CListGroup>
        </div>
    )
}
