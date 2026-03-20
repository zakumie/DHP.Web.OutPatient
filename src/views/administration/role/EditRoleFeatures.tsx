import { CCol, CFormLabel, CRow, CSpinner } from "@coreui/react-pro"
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { useEffect } from "react";
import 'simplebar/dist/simplebar.min.css'
import { MenuStructureItem, FillMenuStructureFromMenuItem, FillFeatureOptionsFromMenuItem, GetItemFromList, IMenuItem } from "../../../helpers/MenuHelper";
import AdministrationService from "../../../services/AdministrationService";
import { t } from "i18next";
import configData from '../../../config.json'
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { EditRoleSubProps } from "./EditRole";
import { useMultiState } from "../../../hooks/useMultiState";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import { useGlobalContext } from "../../../hooks/useCustomContexts";
import { HasUserPermission } from "../../../helpers/GlobalHelper";
import HierarchySelectTreeView from "components/tree/HierarchySelectTreeView";
import { EditRolePreview } from "./EditRolePreview";

const EditRoleFeatures = ({ roleId, onChange }: EditRoleSubProps) => {

    const initialState = {
        menu: [] as MenuStructureItem[],
        errors: [] as IdentityError[],
        features: [] as IMenuItem[],
        featuresLoading: true,
        options: [] as Option[],
        selectedFeatures: [] as string[],
    }
    const globalInfo = useGlobalContext();
    const canEdit = HasUserPermission(configData.PERMISSIONS.EDIT_ROLE, globalInfo?.Permissions);
    const administrationService = new AdministrationService();
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    useEffect(() => {
        async function GetMenuData() {
            if (roleId) {
                let featuresList: IMenuItem[] = componentState.features;
                if(featuresList.length === 0){
                    featuresList = await administrationService.GetFeatures();
                    handleIndividualChange(featuresList, "features")
                }
                var roleMenu = await administrationService.GetMenuByRoleId(roleId);
                if (roleMenu) {
                    var menuStructure: MenuStructureItem[] = [];
                    const selected: string[] = []
                    roleMenu.forEach(menuItem => {
                        FillMenuStructureFromMenuItem(menuStructure, menuItem, false)
                        selected.push(menuItem.item.id)
                        menuItem.children.forEach(item => {
                            selected.push(item.item.id)
                        })
                    });
                    if (featuresList) {
                        var options: Option[] = [];
                        featuresList.forEach(menuItem => {
                            FillFeatureOptionsFromMenuItem(options, menuItem, roleMenu)
                        });
                        handleIndividualChange(options, "options");
                    }
                    handleMultipleChange({
                        menu: menuStructure,
                        selectedFeatures: selected,
                        featuresLoading: false
                    })
                    onChange(selected);
                }
            }
        }
        GetMenuData();
        // eslint-disable-next-line react-hooks/exhaustive-deps   
    }, [roleId])

    const onSelectChange = (selected: string[]) => {
        const selectedItemsWithParents: string[] = selected
        if (selected.length > 0) {
            selected.forEach(value => {
                const parentItem = GetItemFromList(componentState.features, value);
                if (parentItem !== null) {
                    if (selectedItemsWithParents.filter(value => value === parentItem?.parentId).length === 0) {
                        if (parentItem?.parentId != null) {
                            selectedItemsWithParents.push(parentItem?.parentId);
                        }
                    }
                }
            })
        }
        handleIndividualChange(selectedItemsWithParents, "selectedFeatures")
        onChange(selectedItemsWithParents);
    };

    const createTree = (options: Option[]): any[] => {
        return options.map(option => ({
            id: option.value.toString(),
            name: t(`features.${option.value}`) ?? option.text,
            text: t(`features.${option.value}`) ?? option.text,
            children: option.options ? createTree(option.options) : [],
        }));
    };

    const featuresTree = {
        tree: createTree(componentState.options),
        expandedItems: componentState.options.map(option => option.value.toString())
    };

    return (

        (componentState.featuresLoading || !componentState.options) ? 
        <div className="window-spinner">
            <CSpinner color="primary" variant="grow" />
        </div> :
        <div>
            {
                canEdit ? 
                <>
                    <CRow className="mb-3 g-3">
                        <CCol md={6}>
                            <div className="multiselect-form-container">
                                <CFormLabel className="col-form-label">{`${t('rolemanager.labels.availablefeatures')}`}</CFormLabel>
                                <HierarchySelectTreeView
                                    data={featuresTree} 
                                    selected={componentState.selectedFeatures}
                                    setSelected={onSelectChange}
                                    type="Checkbox"
                                    showSelectAll
                                />
                            </div>
                        </CCol>
                        <CCol md={6}>
                            <EditRolePreview
                                selectedIds={componentState.selectedFeatures}
                                options={componentState.options}
                                onPreviewChange={(selected) =>{
                                    handleIndividualChange(selected, "selectedFeatures")
                                    onChange(selected);
                                }}
                                isFeature={true}
                            />
                        </CCol>
                    </CRow>
                    <CRow className="mb-3 g-3">
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CRow>
                </>
                : null
            }
        </div>
    
    )

}

export default EditRoleFeatures;