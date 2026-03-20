import React from "react";
import { CFormSelect } from "@coreui/react-pro";
import { t } from "i18next";
import { DashboardViewType } from "../../services/OperationService";
import { DashboardButton } from "../../views/widgets/WidgetStyledComponents";
import { FILTER_ATTRIBUTES, FilterAttributeName } from "./useDashboardViewOptions";
import { SelectOption } from "../../components/form/SelectControl";

export interface DashboardFiltersProps {
    isLoading: boolean;
    // Accept hook state and functions directly
    hookDashboardViewState: {
        viewType: DashboardViewType;
        stateOptions?: SelectOption[];
        regionOptions?: SelectOption[];
        facilityOptions?: SelectOption[];
        providerOptions?: SelectOption[];
        selectedStateFilter?: string;
        selectedRegionFilter?: string;
        selectedFacilityFilter?: string;
        selectedProviderFilter?: string;
    };
    changeViewFilter: (viewType: DashboardViewType) => void;
    hookOnFilterClick: (value: string, stateAttributeName: FilterAttributeName) => void;
    showOrganizationFilter?: boolean;
    showStateFilter?: boolean;
    showRegionFilter?: boolean;
    showBuildingFilter?: boolean;
    showProviderFilter?: boolean;
    disableProviderSelect?: boolean;
    style?: React.CSSProperties;
}

export const DashboardFilters: React.FC<DashboardFiltersProps> = ({
    isLoading,
    hookDashboardViewState,
    changeViewFilter,
    hookOnFilterClick,
    showOrganizationFilter = false,
    showStateFilter = false,
    showRegionFilter = false,
    showBuildingFilter = false,
    showProviderFilter = false,
    disableProviderSelect = false,
    style,
}) => {
    return (
        <span style={{ display: 'inline-flex', ...style }}>
            {
                showOrganizationFilter && (
                    <DashboardButton 
                        onClick={isLoading ? undefined : () => changeViewFilter(DashboardViewType.Organization)} 
                        className={`${isLoading ? "" : "selectable"}${hookDashboardViewState.viewType === DashboardViewType.Organization ? " active" : ""}`}
                    >
                        Organization
                    </DashboardButton>
                )
            }
            {
                showStateFilter && hookDashboardViewState.stateOptions && hookDashboardViewState.stateOptions.length > 0 && (
                    <DashboardButton 
                        onClick={isLoading ? undefined : () => changeViewFilter(DashboardViewType.State)} 
                        className={`${isLoading ? "" : "selectable"}${hookDashboardViewState.viewType === DashboardViewType.State ? " active" : ""}`}
                    >
                        State
                    </DashboardButton>
                )
            }
            {
                showRegionFilter && hookDashboardViewState.regionOptions && hookDashboardViewState.regionOptions.length > 0 && (
                    <DashboardButton 
                        onClick={isLoading ? undefined : () => changeViewFilter(DashboardViewType.Region)} 
                        className={`${isLoading ? "" : "selectable"}${hookDashboardViewState.viewType === DashboardViewType.Region ? " active" : ""}`}
                    >
                        Region
                    </DashboardButton>
                )
            }
            {
                showBuildingFilter && hookDashboardViewState.facilityOptions && hookDashboardViewState.facilityOptions.length > 0 && (
                    <DashboardButton 
                        onClick={isLoading ? undefined : () => changeViewFilter(DashboardViewType.Building)} 
                        className={`${isLoading ? "" : "selectable"}${hookDashboardViewState.viewType === DashboardViewType.Building ? " active" : ""}`}
                    >
                        Facility
                    </DashboardButton>
                )
            }
            {
                showProviderFilter && hookDashboardViewState.providerOptions && hookDashboardViewState.providerOptions.length > 0 && (
                    <DashboardButton 
                        onClick={isLoading ? undefined : () => changeViewFilter(DashboardViewType.Provider)} 
                        className={`${isLoading ? "" : "selectable"}${hookDashboardViewState.viewType === DashboardViewType.Provider ? " active" : ""}`}
                    >
                        Provider
                    </DashboardButton>
                )
            }
            &nbsp;
            {
                (hookDashboardViewState.viewType === DashboardViewType.State) ?
                    hookDashboardViewState.stateOptions ? 
                        <CFormSelect
                            options={hookDashboardViewState.stateOptions}
                            value={hookDashboardViewState.selectedStateFilter}
                            onChange={event => hookOnFilterClick(event.target.value, "selectedStateFilter")}
                            style={{ paddingTop: "5px", paddingBottom: "5px", fontSize: "10px" }}
                            disabled={isLoading}
                        /> :
                        <span style={{lineHeight: "24px"}}>1{t('global.grids.loading')}</span> :
                    null
            }
            {
                (hookDashboardViewState.viewType === DashboardViewType.Region) ?
                    hookDashboardViewState.regionOptions ? 
                        <CFormSelect
                            options={hookDashboardViewState.regionOptions}
                            value={hookDashboardViewState.selectedRegionFilter}
                            onChange={event => hookOnFilterClick(event.target.value, "selectedRegionFilter")}
                            style={{ paddingTop: "5px", paddingBottom: "5px", fontSize: "10px" }}
                            disabled={isLoading}
                        /> : 
                        <span style={{lineHeight: "24px"}}>2{t('global.grids.loading')}</span> :
                    null
            }
            {
                (hookDashboardViewState.viewType === DashboardViewType.Building) ?
                    hookDashboardViewState.facilityOptions ? 
                        <CFormSelect
                            options={hookDashboardViewState.facilityOptions}
                            value={hookDashboardViewState.selectedFacilityFilter}
                            onChange={event => hookOnFilterClick(event.target.value, "selectedFacilityFilter")}
                            style={{ paddingTop: "5px", paddingBottom: "5px", fontSize: "10px" }}
                            disabled={isLoading}
                        /> : 
                        <span style={{lineHeight: "24px"}}>3{t('global.grids.loading')}</span> :
                    null
            }
            {
                (hookDashboardViewState.viewType === DashboardViewType.Provider) ?
                    hookDashboardViewState.providerOptions ? 
                        <CFormSelect
                            disabled={disableProviderSelect || isLoading}
                            options={hookDashboardViewState.providerOptions}
                            value={hookDashboardViewState.selectedProviderFilter}
                            onChange={event => hookOnFilterClick(event.target.value, "selectedProviderFilter")}
                            style={{ paddingTop: "5px", paddingBottom: "5px", fontSize: "10px" }}
                        /> : 
                        <span style={{lineHeight: "24px"}}>4{t('global.grids.loading')}</span> :
                    null
            }
        </span>
    );
};
