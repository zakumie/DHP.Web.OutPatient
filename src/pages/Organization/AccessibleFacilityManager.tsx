// src\pages\Organization\AccessibleFacilityManager.tsx

import { CRow, CCol, CFormLabel, CSpinner } from "@coreui/react-pro";
import Grid from "components/grid/Grid";

import ErrorAlertsContainer from "components/containers/ErrorAlertsContainer";
import MultiSelect from "components/multiSelect/MultiSelect";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import HierarchySelectTreeView from "components/tree/HierarchySelectTreeView";
import { error } from "console";
import { t } from "i18next";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AssignedFacility } from "services/AdministrationService";
import { enumerate, TreeInfo, TreeItemElement } from "helpers/TreeHelper";
import { unique } from "helpers/GlobalHelper";
import { SelectOption } from "components/form/SelectControl";
import { IdName } from "views/administration/facilityUser/useFacilityOrganizations";

interface AccessibleFacilityManagerProps {
    facilitiesTree: TreeInfo|null,
    regions: IdName[],
    states: SelectOption[],

    facilityUpdated: (selected: AssignedFacility[]) => void,
}

const AccessibleFacilityManager = (props : AccessibleFacilityManagerProps) => {
    const loaded = true;
    const loading = false;
    // const [facilityItems, setFacilityItems] = useState<AssignedFacility[]>([]);
    const [checkedTreeItems, setCheckedTreeItems] = useState<string[]>([]);
    const [stateItems, setStateItems] = useState<Option[]>([]);
    const [regionItems, setRegionItems] = useState<Option[]>([]);
    const [treePaths, setTreePaths] = useState<string[]>([]);
    const [facilityItems, setFacilityItems] = useState<AssignedFacility[]>([]);
    const [treeItems, setTreeItems] = useState<TreeInfo|null>(null);

    const [selectedOrganizations, setSelectedOrganizations] = useState<string[]>([]);
    const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
    const [selectedStates, setSelectedStates] = useState<string[]>([]);
    // const [states, setstates] = useState<SelectOption[]>([]);
    // const [regions, setregions] = useState<IdName[]>([]);

    const facilityColumns = [
        { label: t('usermanager.labels.state'), key: 'stateName', _style: { width: '20%' }},
        { label: t('usermanager.labels.region'), key: 'regionName', _style: { width: '40%' }},
        { label: t('usermanager.labels.facility'), key: 'facilityName', _style: { width: '40%' }},
    ];

//#region Preparing tree items    
    useEffect(() => {
        // Rebuild tree to remove top-level organizations and go down to the STATE level
        const originalTreeItems = props.facilitiesTree?.tree.reduce((acc, x) => x.children == null ? acc : acc.concat(x.children), [] as TreeItemElement[]) ?? [];
        const treeItems = originalTreeItems.filter(treeItem => treeItem.id != undefined);

        const paths: string[] = [];
        enumerate(treeItems, x => paths.push(x.id));

        let checkedIds = paths.filter(x => selectedOrganizations.some(o => x.endsWith(`/${o}`)) || checkedTreeItems.some(o => x.endsWith(`${o}`)) );
        checkedIds = checkedIds.reduce((acc, x) => {
            const arr = x.split('/').filter(y => y !== '' && y != null);
            if(arr.length !== 3) return [...acc];

            return [
                ...acc,
                ...[`/${arr[0]}/`, `/${arr[0]}/${arr[1]}/`, `/${arr[0]}/${arr[1]}/${arr[2]}`, ],
            ];
        }, [] as string[]);

        setTreePaths(paths);
        setCheckedTreeItems(unique([
            ...checkedIds,
            ...paths.filter(x => selectedRegions.some(r => x.includes(`/${r}/`))),
            ...paths.filter(x => selectedStates.some(s => x.includes(`/${s}/`))),
        ]));

        const tree = {
            ...props.facilitiesTree,
            tree: treeItems,
        } as TreeInfo;

        setTreeItems(tree);
    }, [
        props.facilitiesTree, 
        selectedOrganizations,
        selectedRegions,
        selectedStates,
    ]);

    useEffect(() => {
        const rm = props.regions.reduce((acc, r) => { 
            acc[r.id] = r.name; 
            return acc; }, 
            {} as Record<string, string>);
        const regionItems = Object.entries(rm).map(x => ({ 
            value: x[0],
            text: x[1], 
            selected: selectedRegions.includes(x[0]!),
        } as Option));
        regionItems.sort((a, b) => a.text?.localeCompare(b.text!) ?? 0);
        const stateItems = props.states.map(x => ({ 
                text: x.label, 
                value: x.value,
                selected: selectedStates.includes(x.value!),
            } as Option));
        stateItems.sort((a, b) => a.text?.localeCompare(b.text!) ?? 0);

        setRegionItems(regionItems);
        setStateItems(stateItems);
    }, [
        props.regions, 
        props.states, 
        selectedRegions,
        selectedStates,
    ]);
//#endregion Preparing tree items    

    const disabledTreeItems = useMemo(() => {
        let selectedNodeIds = treePaths
            .filter(x => (selectedRegions.some(r => x.includes(`/${r}/`)))
                || (selectedStates.some(s => x.includes(`/${s}/`)))
            );

        selectedNodeIds = unique(selectedNodeIds);

        return selectedNodeIds;
    }, [treePaths, selectedStates, selectedRegions]);

    useEffect(() => {
        const fis: AssignedFacility[] = [];
        const processItem = (x: TreeItemElement, p?: TreeItemElement[]) => {
            // we're looking for state-region-faculty nodes only
            if(x.level !== 3 || !checkedTreeItems.includes(x.id)) return;

            fis.push({
                orgId: x.item.id,
                stateId: p![0].item.id,
                stateName: p![0].item.name,
                regionId: p![1].item.id, // we should have proper id for all the region nodes
                regionName: p![1].item.name,
                facilityName: x.item.name,
            });
        }
        enumerate(treeItems?.tree, processItem);
        setFacilityItems(fis);
        props.facilityUpdated(fis);
    }, [treeItems, checkedTreeItems]);

    const handleTreeSelectionChange = (arr: string[]) => {
        const incoming = new Set<string>(arr);
        const current = new Set<string>(checkedTreeItems);

        const added = arr.filter(x => !current.has(x));
        const unchanged = [...arr, ...checkedTreeItems].filter(x => current.has(x) && incoming.has(x));

        // we're going to

        // add ALL the added and their children
        let toAdd = added.reduce((acc, x) => {
            const arr = x.split('/').filter(y => y !== '' && y != null);
            if(arr.length !== 3) return [...acc];

            return [
                ...acc,
                ...[`/${arr[0]}/`, `/${arr[0]}/${arr[1]}/`, `/${arr[0]}/${arr[1]}/${arr[2]}`, ],
            ];
        }, [] as string[]);

        // do nothing with the unchanged
        // combine the results and save it into checkedTreeItems        
        const checkedIds = unique([
            ...toAdd,
            ...unchanged,
            ...treePaths.filter(x => selectedRegions.some(r => x.includes(`/${r}/`))),
            ...treePaths.filter(x => selectedStates.some(s => x.includes(`/${s}/`))),
        ]);
        setCheckedTreeItems(checkedIds);
    }
    
    const handleRegionsChange = (s: Option[]) => {
        const newIds = s.map(x => x.value as string);
        const added = newIds.filter(x => !selectedRegions.includes(x));
        const deleted = selectedRegions.filter(x => !newIds.includes(x));

        setSelectedRegions([
            ...added,
            ...selectedRegions.filter(x => !deleted.includes(x)),
        ]);

        let addedNodes = [] as string[];
        let deletedNodes = [] as string[];

        treePaths.forEach(x => {
            if(added.some(y => x.includes(`/${y}/`))) addedNodes.push(x);
            else if(deleted.some(y => x.includes(`/${y}/`))) deletedNodes.push(x);
        });

        let sel = [
            ...addedNodes,
            ...selectedOrganizations.filter(x => !deletedNodes.some(y => y.includes(x))),
        ];
        setSelectedOrganizations(sel);
        // handleMultipleChange({
        //     'selectedOrganizations': sel,
        // });
    }

    const handleStatesChange = (s: Option[]) => {
        const newIds = s.map(x => x.value as string);
        const added = newIds.filter(x => !selectedStates.includes(x));
        const deleted = selectedStates.filter(x => !newIds.includes(x));

        setSelectedStates([
            ...added,
            ...selectedStates.filter(x => !deleted.includes(x)),
        ]);

        let addedNodes = [] as string[];
        let deletedNodes = [] as string[];

        treePaths.forEach(x => {
            if(added.some(y => x.includes(`/${y}/`))) addedNodes.push(x);
            else if(deleted.some(y => x.includes(`/${y}/`))) deletedNodes.push(x);
        });

        let sel = [
            ...addedNodes,
            ...selectedOrganizations.filter(x => !deletedNodes.some(y => y.includes(x))),
        ];
        setSelectedOrganizations(sel);
        // handleMultipleChange({
        //     'selectedOrganizations': sel,
        // });
    }


    {/* #region Accessible facilities */}
    return (
        <CRow className="mt-3 mb-2">
            <CCol md={12}>
                <CRow className="mb-3">
                    <CCol md={6}>
                        {loaded && 
                        <>
                            <CFormLabel style={{ color: "#1483b3", }}>{t('usermanager.labels.region')}</CFormLabel>
                            <MultiSelect 
                                autoFocusSearch
                                key={`regions${regionItems.length}`}
                                className="app-from-input roles-multi-select" 
                                onChange={handleRegionsChange}
                                id="regionSelect" 
                                placeholder={t('global.multiselect.placeholder')} 
                                options={regionItems} 
                                />
                        </>
                        }
                    </CCol>
                    <CCol md={6}>
                        {loaded && 
                        <>
                            <CFormLabel style={{ color: "#1483b3", }}>{t('usermanager.labels.state')}</CFormLabel>
                            <MultiSelect
                                autoFocusSearch 
                                key={`states${stateItems.length}`}
                                className="app-form-input roles-multi-select" 
                                onChange={handleStatesChange}
                                id="stateSelect" 
                                placeholder={t('global.multiselect.placeholder')} 
                                options={stateItems}
                            />
                        </>
                        }
                    </CCol>
                </CRow>
                {/* //Regions Selector */}

                <CRow className="mb-3">
                    <CCol md={6}>
                        <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.organizations')}</CFormLabel>
                        <div className="multiselect-form-container">
                            {treeItems ? (
                                <Suspense fallback={<CSpinner color="primary" variant="grow" />}>
                                    <HierarchySelectTreeView
                                        data={treeItems}
                                        selected={checkedTreeItems}
                                        disabled={disabledTreeItems}
                                        setSelected={handleTreeSelectionChange}
                                        type="Checkbox"
                                        showSelectAll
                                    />
                                </Suspense>
                            ) : null }
                        </div>
                    </CCol>
                    <CCol md={6}>
                        <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.selectedfacilities')}</CFormLabel>
                        <div className="multiselect-form-container">
                        <Grid 
                            sortingColumn=""
                            sortingDirection="asc"
                            columns={facilityColumns} 
                            items={facilityItems}
                            loading={loading}
                            clickableRows={true}
                            selectable={false}
                        />
                        </div>
                    </CCol>
                </CRow>
            </CCol>
        </CRow>
    );
    {/* #region Accessible facilities */}
}

export default AccessibleFacilityManager;