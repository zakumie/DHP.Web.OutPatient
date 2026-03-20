import { useEffect } from "react";
import { User } from "../../services/AdministrationService";
import { SelectOption } from "../../components/form/SelectControl";
import { useMultiState } from "../../hooks/useMultiState";
import { getEnumValueFromSession, idAndNameToSelectOptions, referencesToSelectOptions, sortSelectOption } from "../../helpers/GlobalHelper";
import OperationService, { DashboardViewType } from "../../services/OperationService";
import ProviderService from "../../services/ProviderService";
import { GENERAL_BILLABLE_ELIGIBILITY } from "../../constants/globalConstants";

export const SELECTED_STATE_FILTER = "selectedStateFilter";
export const SELECTED_REGION_FILTER = "selectedRegionFilter";
export const SELECTED_FACILITY_FILTER = "selectedFacilityFilter";
export const SELECTED_PROVIDER_FILTER = "selectedProviderFilter";
export const FILTER_ATTRIBUTES = [SELECTED_STATE_FILTER, SELECTED_REGION_FILTER, SELECTED_FACILITY_FILTER, SELECTED_PROVIDER_FILTER] as const;
export type FilterAttributeName = typeof FILTER_ATTRIBUTES[number];

export const useDashboardViewOptions = (
    currentUser: User, 
    isAdmin: boolean, 
    sessionViewType: string, 
    updateRequireRefresh: () => void, 
    defaultViewType: DashboardViewType = DashboardViewType.Provider,
    sessionStateKey?: string, 
    sessionRegionKey?: string, 
    sessionFacilityKey?: string, 
    sessionProviderKey?: string
) => {
    const initialState = {
        viewType: (getEnumValueFromSession(sessionViewType, DashboardViewType) as DashboardViewType | null) === null || !isAdmin ? defaultViewType : (getEnumValueFromSession(sessionViewType, DashboardViewType) as DashboardViewType | null)!,
        facilityOptions: undefined as SelectOption[] | undefined,
        stateOptions: undefined as SelectOption[] | undefined,
        regionOptions: undefined as SelectOption[] | undefined,
        providerOptions: undefined as SelectOption[] | undefined,
        selectedFacilityFilter: sessionFacilityKey ? sessionStorage.getItem(sessionFacilityKey) ?? sessionStorage.getItem("sorgid") ?? "" : "",
        selectedProviderFilter: sessionProviderKey ? sessionStorage.getItem(sessionProviderKey) ?? currentUser.userid : "",
        selectedRegionFilter: sessionRegionKey ? sessionStorage.getItem(sessionRegionKey) ?? "" : "",
        selectedStateFilter: sessionStateKey ? sessionStorage.getItem(sessionStateKey) ?? "" : "",
    }
    
    const { componentState, handleIndividualChange } = useMultiState(initialState)

    const providerService = new ProviderService()
    const operationService = new OperationService()

    useEffect(() => {
        const loadDropdownData = async () => {
            // Load Facility Data
            if (sessionFacilityKey) {
                const facilityOptions = currentUser.organizationpairs ?
                currentUser.organizationpairs.map((org) => ({
                    label: org.value,
                    value: org.key,
                })).sort(sortSelectOption()) : [];
                handleIndividualChange(facilityOptions, "facilityOptions");
                if (componentState.selectedFacilityFilter === "") {
                    const selectedFacility = facilityOptions[0]?.value
                    const sessionFacility = sessionStorage.getItem("sorgid")
                    handleIndividualChange(sessionFacility ?? selectedFacility, SELECTED_FACILITY_FILTER);
                    if (sessionFacility ?? selectedFacility ?? "") {
                        sessionStorage.setItem(sessionFacilityKey, sessionStorage.getItem("sorgid") ?? selectedFacility);
                    }
                }
            }

            const [providers, states, regions] = await Promise.all([
                sessionProviderKey ? providerService.GetProviders({
                    userId: currentUser.userid,
                    roleBillableTypeIds: GENERAL_BILLABLE_ELIGIBILITY
                }) : undefined,
                sessionStateKey ? operationService.GetStates() : undefined,
                sessionRegionKey ? operationService.GetRegions() : undefined,
            ]);

            // Load Provider Data
            if (providers && sessionProviderKey) {
                const providerOptions = providers.map((provider) => ({
                    value: provider.userid,
                    label: `${provider.lastname}, ${provider.firstname}`,
                })).sort(sortSelectOption(`${currentUser.lastname}, ${currentUser.firstname}`));
                handleIndividualChange(providerOptions,"providerOptions");
                if (componentState.selectedProviderFilter === "") {
                    handleIndividualChange(currentUser.userid ?? "", SELECTED_PROVIDER_FILTER);
                    if (currentUser.userid) {
                        sessionStorage.setItem(sessionProviderKey, currentUser.userid);
                    }  
                }
            }

            // Load Region Data
            if (regions && sessionRegionKey) {
                const regionOptions = idAndNameToSelectOptions(regions);
                handleIndividualChange(regionOptions, "regionOptions");
                if (componentState.selectedRegionFilter === "") {
                    const selectedRegion = regionOptions[0]?.value
                    handleIndividualChange(selectedRegion ?? "", SELECTED_REGION_FILTER);
                    if (selectedRegion) {
                        sessionStorage.setItem(sessionRegionKey, selectedRegion);
                    }  
                }
            }

            // Load State Data
            if (states && sessionStateKey) {
                const stateOptions = referencesToSelectOptions(states, "desc");
                handleIndividualChange(stateOptions, "stateOptions");
                if (componentState.selectedStateFilter === "") {
                    const selectedState = stateOptions[0]?.value
                    handleIndividualChange(selectedState ?? "", SELECTED_STATE_FILTER);
                    if (selectedState) {
                        sessionStorage.setItem(sessionStateKey, selectedState);
                    }  
                }
            }
        };
        loadDropdownData()
        updateRequireRefresh()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentUser , componentState.selectedFacilityFilter]);

    const onFilterClick = (value: string, stateAttributeName: FilterAttributeName) => {
        // Validate filter attribute
        if (!FILTER_ATTRIBUTES.includes(stateAttributeName)) {
            return;
        }
        
        handleIndividualChange(value, stateAttributeName)
        updateRequireRefresh()
        
        const sessionKeyMap: Record<FilterAttributeName, string | undefined> = {
            [SELECTED_FACILITY_FILTER]: sessionFacilityKey,
            [SELECTED_REGION_FILTER]: sessionRegionKey,
            [SELECTED_STATE_FILTER]: sessionStateKey,
            [SELECTED_PROVIDER_FILTER]: sessionProviderKey
        };
        
        const sessionKey = sessionKeyMap[stateAttributeName];
        if (sessionKey) {
            sessionStorage.setItem(sessionKey, value.toString());
        }
    }

    const changeViewFilter = (value: DashboardViewType) => {
        handleIndividualChange(value, "viewType")
        updateRequireRefresh()
        sessionStorage.setItem(sessionViewType, value.toString());
    }
    
    return {
        componentState,
        handleIndividualChange,
        changeViewFilter,
        onFilterClick
    }

}
