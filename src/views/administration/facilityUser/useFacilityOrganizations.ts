import { useEffect } from 'react';
import { useSelector } from "react-redux";

import ReferenceService from "../../../services/ReferenceService";
import OrganizationService, {
    Organization,
    AccessibleOrgRegion,
    EmployedByOrgRegion,
    ContractOrganizationWithDetails
} from "../../../services/OrganizationService";
import { Address } from '../../../services/Models';

import { SelectOption } from "../../../components/form/SelectControl";

import { TreeInfo, TreeItemElement } from "../../../helpers/TreeHelper";
import { getReferencesSelectOptionByType } from "../../../helpers/GlobalHelper";
import { useMultiState } from "../../../hooks/useMultiState";

import { RootState } from "../../../reducers";
import configData from '../../../config.json';
import { guidEmpty } from 'constants/globalConstants';
import { useCurrentUser } from 'modules/current-user';
import { useService } from 'contexts/ServicesContext';
import { KeysOfType } from 'types/common.types';

export interface IdName {
    id: string,
    name: string,
    item?: any;
}
interface DetailedFacility extends IdName {
    state: IdName,
    region: IdName
}

const authUserSelector = (state: RootState) => state.auth.user;

const getStateRefsFromFacilitiesAddresses = (addresses:Address[]):string[] => {
    return addresses.reduce((acc:string[], address:Address) => {
        if(acc.includes(address?.state)) return acc;
        const newAcc = [...acc];
        newAcc.push(address?.state);
        return newAcc;
    },[]);
}

const getFacilityRegionsInState = (facilities:DetailedFacility[]):string[] => {
    return facilities.reduce((acc:string[], facilitiy:DetailedFacility) => {
        if(acc.includes(facilitiy.region.id)) return acc;
        const newAcc = [...acc];
        newAcc.push(facilitiy.region.id);
        return newAcc;
    },[]);
}

export const EMPTY_REGION: EmployedByOrgRegion = {
    id: guidEmpty,
    employedByOrgId: guidEmpty,
    regionName: 'No region',
    orgName: 'No organization',
    type: 'No organization type',
    typeid: 0,
    linkedFacilities: null,
} as const;

export function useFacilityOrganizations() {
    const connectedUser = useSelector(authUserSelector);

    // state
    const initialState = {
        facilitiesTree: undefined as TreeInfo | undefined,
        employmentOrganization: undefined as Organization | undefined,
        availableRegions: [] as IdName[],
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    useEffect(() => {
        const init = async() => {
            const organizationService = new OrganizationService();
            const referenceService = new ReferenceService();
            const [ 
                references, 
                rootOrg, 
                allEmploymentOrgRegions, 
                orgs, 
            ] = await Promise.all([
                referenceService.GetReferences(),
                organizationService.GetOrganizationDetailByOrgId(connectedUser.orgid),
                organizationService.GetEmployedByOrgRegions(connectedUser.orgid),
                organizationService.GetFacilityOrganizations(connectedUser.orgid),
            ]);

            const facilityOrgs:ContractOrganizationWithDetails[] = orgs.filter((org:ContractOrganizationWithDetails) => org.id !== connectedUser.orgid);
            const employmentOrganization:Organization | undefined = rootOrg;
            handleIndividualChange(employmentOrganization, "employmentOrganization");

            const facilitiesAddresses:Address[] = facilityOrgs.map((org:ContractOrganizationWithDetails) => org.organizationaddress);

            // organizations which the current employment organization has as facilities
            // stats refs
            const states = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES);

            // make facilities objects with needed tree details
            const availableRegions: IdName[] = allEmploymentOrgRegions.map(region => {return {id: region.id, name: region.regionName} })
            const detailedFacilities: DetailedFacility[] = facilityOrgs.map((facility: ContractOrganizationWithDetails) => {
                const { organizationaddress: address, accessibleorgregions } = facility;
                const facilityRegion: AccessibleOrgRegion | undefined = accessibleorgregions[0];
                const state: SelectOption | undefined = states?.find((s: SelectOption) => s.value === address?.state);
            
                const region: EmployedByOrgRegion = facilityRegion
                    ? allEmploymentOrgRegions.find((r: EmployedByOrgRegion) => r.id === facilityRegion.employedByOrgRegionId) ?? EMPTY_REGION
                    : EMPTY_REGION;

                return {
                    id: facility.id,
                    name: facility.name,
                    state: {
                        id: state?.value ?? '',
                        name: state?.label ?? '',
                    },
                    region: {
                        id: region.id,
                        name: region.regionName,
                        item: facilityRegion?.employedByOrgRegionId,
                    },
                };
            });

            // all state refs in accessible facilities
            const stateRefs:string[] = getStateRefsFromFacilitiesAddresses(facilitiesAddresses);

            // states children tree
            const statesChildren = stateRefs.map((stateRefId:string):TreeItemElement => {
                const state = states.find((state:SelectOption) => state.value === stateRefId);
                // facilities in this state
                const facilitiesInThisState:DetailedFacility[] = detailedFacilities.filter((facility:DetailedFacility) => {
                    return stateRefId === facility?.state.id
                });

                // all region ids from facilities in this state 
                const regionsIdsInThisState = getFacilityRegionsInState(facilitiesInThisState);

                // regions children tree
                const regionsChildren:TreeItemElement[] = regionsIdsInThisState.map((regionId:string) => {
                    const facilitiesInThisRegion:DetailedFacility[] = facilitiesInThisState.filter((facility:DetailedFacility) => {
                        return facility.region.id === regionId
                    });
                    
                    // facilities children tree
                    const facilitiesChildren:TreeItemElement[] = facilitiesInThisRegion.map((facility:DetailedFacility) => {
                        const facilityTreeElement:TreeItemElement = {
                            id: `/${stateRefId}/${regionId}/${facility.id}`,
                            name: facility.name,
                            item: facility,
                            level: 3,
                            children: []
                        }

                        return facilityTreeElement;
                    });

                    const { region } = facilitiesInThisRegion[0]

                    const regionTreeElement:TreeItemElement = {
                        id: `/${stateRefId}/${regionId}/`,
                        item: { ...region, item: region, },
                        level: 2,
                        children: [...facilitiesChildren],
                        name: region.name,
                    }
                    return regionTreeElement;
                })

                return {
                    id: `/${state?.value}/`,
                    name: state?.label,
                    item: { id: state?.value, name: state?.label, item: state, },
                    level: 1,
                    children: [...regionsChildren]
                } as TreeItemElement;
            });

            const extendedItemsIds = statesChildren.reduce((acc:string[], stateTreeElement:TreeItemElement) => {
                let newAcc = [...acc, stateTreeElement.id];

                const { children } = stateTreeElement;
                const regionChildrenIds:string[] | undefined = children?.map((regionTreeElement:TreeItemElement) => regionTreeElement.id);

                if(regionChildrenIds) newAcc = [...newAcc, ...regionChildrenIds]

                return newAcc;
            },[]);

            const tree: TreeInfo = {
                tree: [{
                    id: rootOrg.id,
                    item: {...rootOrg},
                    level: 0,
                    children: [...statesChildren]
                }],
                expandedItems: [rootOrg.id, ...extendedItemsIds]
            };

            handleMultipleChange({
                facilitiesTree: tree,
                employmentOrganization: employmentOrganization,
                availableRegions,
            })
        }
        if(connectedUser) init()
    },[connectedUser, handleIndividualChange, handleMultipleChange])

    return {
        employmentOrganization: componentState.employmentOrganization,
        facilitiesTree: componentState.facilitiesTree,
        availableRegions: componentState.availableRegions,
    }
}

export const useFacilityOrganization = () => {

    const connectedUser = useCurrentUser();

    // state
    const initialState = {
        stateTree: undefined as TreeInfo | undefined,
        regionTree: undefined as TreeInfo | undefined,
        employmentOrganization: undefined as Organization | undefined,
        availableRegions: [] as IdName[],
    }
    const { componentState, handleMultipleChange } = useMultiState(initialState)
    const organizationService = useService(OrganizationService)
    const referenceService = useService(ReferenceService)

    useEffect(() => {
        const init = async() => {
            const [ 
                references, 
                employmentOrganization, 
                allEmploymentOrgRegions, 
                orgs, 
            ] = await Promise.all([
                referenceService.GetReferences(),
                organizationService.GetOrganizationDetailByOrgId(connectedUser.orgid),
                organizationService.GetEmployedByOrgRegions(connectedUser.orgid),
                organizationService.GetFacilityOrganizations(connectedUser.orgid),
            ]);
            const facilityOrgs = orgs.filter((org) => org.id !== connectedUser.orgid);
            const facilitiesAddresses = facilityOrgs.map((org) => org.organizationaddress);

            // organizations which the current employment organization has as facilities
            // stats refs
            const states = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES);

            // make facilities objects with needed tree details
            const availableRegions: IdName[] = allEmploymentOrgRegions.map(region => ({id: region.id, name: region.regionName}))
            const detailedFacilities: DetailedFacility[] = facilityOrgs.map((facility: ContractOrganizationWithDetails) => {
                const { organizationaddress: address, accessibleorgregions } = facility;
                const regionEmployedbyOrgIds = accessibleorgregions.map(aor => aor.employedByOrgRegionId);
                const state: SelectOption | undefined = states?.find((s: SelectOption) => s.value === address?.state);
                const region: EmployedByOrgRegion = allEmploymentOrgRegions.find((r: EmployedByOrgRegion) => regionEmployedbyOrgIds.includes(r.id)) ?? EMPTY_REGION
                return {
                    id: facility.id,
                    name: facility.name,
                    state: {
                        id: state?.value ?? '',
                        name: state?.label ?? '',
                    },
                    region: {
                        id: region.id,
                        name: region.regionName,
                        item: region.employedByOrgId
                    },
                };
            });

            const getTreeChildren = (refs: string[], key: keyof DetailedFacility & KeysOfType<DetailedFacility, IdName>) => {
                const treeChildren = refs.map(refId => {
                    const facilitiesInThisRef: DetailedFacility[] = detailedFacilities.filter((facility: DetailedFacility) => {
                        return refId === facility[key].id
                    })
                    const facilitiesChildren = facilitiesInThisRef.map(facility => {
                        const facilityTreeElement: TreeItemElement = {
                            id: `/${refId}/${facility.id}`,
                            name: facility.name,
                            item: facility,
                            level: 2,
                            children: []
                        }
                        return facilityTreeElement
                    })
                    const targetEl = facilitiesInThisRef[0][key]
                    return {
                        id: `/${targetEl.id}/`,
                        name: targetEl.name,
                        item: { ...targetEl, item: targetEl, },
                        level: 1,
                        children: [...facilitiesChildren]
                    } as TreeItemElement;
                })
                return treeChildren;
            }

            const createTree = (targetTree: TreeItemElement[]) => {
                const extendedItemIds = targetTree.reduce((acc: string[], treeElement: TreeItemElement) => {
                    let newAcc = [...acc, treeElement.id]
                    return newAcc;
                }, [])
                const tree: TreeInfo = {
                    tree: [{
                        id: employmentOrganization.id,
                        item: {...employmentOrganization},
                        level: 0,
                        children: [...targetTree]
                    }],
                    expandedItems: [employmentOrganization.id, ...extendedItemIds]
                }
                return tree;
            }

            // all state refs in accessible facilities
            const stateRefs = getStateRefsFromFacilitiesAddresses(facilitiesAddresses);
            const statesTree = getTreeChildren(stateRefs, "state")
            const stateTree = createTree(statesTree)

            const regionRefs = getFacilityRegionsInState(detailedFacilities)
            const regionsTree = getTreeChildren(regionRefs, "region")
            const regionTree = createTree(regionsTree)

            handleMultipleChange({
                stateTree,
                regionTree,
                employmentOrganization,
                availableRegions
            })
        }
        if (connectedUser) init()
    }, [connectedUser, handleMultipleChange, organizationService, referenceService])

    return {
        employmentOrganization: componentState.employmentOrganization,
        stateTree: componentState.stateTree,
        regionTree: componentState.regionTree,
        availableRegions: componentState.availableRegions,
    }
}