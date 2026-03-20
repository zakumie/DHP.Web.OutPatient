import { useEffect } from "react";
import { CCardBody, CCard } from "@coreui/react-pro";
import EditIcon from '@mui/icons-material/Edit';
import { t } from "i18next";

import Grid from "../../../components/grid/Grid";
import ActionButton from "../../../components/buttons/ActionButton";
import OrganizationService, { EmployedByOrgRegion } from "../../../services/OrganizationService";
import { useMultiState } from "../../../hooks/useMultiState";
import NewRegion from "../../../views/facility/region/NewRegion";
import EditRegion from "../../../views/facility/region/EditRegion";

interface RegionTabProps {
    orgId: string
}

const RegionTab = ({orgId}: RegionTabProps) => {

    const initialState = {
        regions: [] as EmployedByOrgRegion[],
        selectedRegion: null as EmployedByOrgRegion | null,
        isLoaded: false
    }

    const organizationService = new OrganizationService();

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const columns = [
        { key: 'regionName', label: t('regionmanager.labels.name'), filter: false, sorter: false, _style: { width: '95%' } },
        { key: 'actions', label: t('global.grids.header.actions'), filter: false, sorter: false, _style: { width: '5%' }}
    ]

    async function FetchRegionData() {
        handleIndividualChange(false, "isLoaded");
        const regions = await organizationService.GetEmployedByOrgRegions(orgId);
        handleMultipleChange({
            regions: regions,
            isLoaded: true
        });
    }

    useEffect(() => {
        if (!componentState.isLoaded) {      
            FetchRegionData();            
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [componentState.isLoaded])

    const getActions = (item: EmployedByOrgRegion) => {
        return (
            <>
                <td className="py-2">
                    <table>
                        <tbody>
                            <tr>
                                <td>
                                    <ActionButton
                                        onClick={() => handleIndividualChange({...item}, "selectedRegion")}
                                        color="primary" 
                                        isOutline
                                        inputClassName="app-edit-btn me-1"
                                        text={t('global.buttons.text.edit')}
                                        tooltipText={t('regionmanager.tooltips.edit')} 
                                        icon={<EditIcon />}
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </>
        )
    }

    const scopedColumns = {
        regionName: (item: EmployedByOrgRegion) => { return <td>{(item.regionName ?? "")}</td> },
        actions: (item: EmployedByOrgRegion) => { return getActions(item); }
    };

    return (
        <CCard>
            <CCardBody>
                <NewRegion fetchData={FetchRegionData} orgId={orgId} />
                {componentState.isLoaded ? <EditRegion visible={componentState.selectedRegion != null} fetchData={FetchRegionData} handleClose={() => handleIndividualChange(null, "selectedRegion")} region={componentState.selectedRegion} /> : null }
                <Grid sortingColumn="name" sortingDirection="asc" loading={!componentState.isLoaded} columns={columns} scopedColumns={scopedColumns} items={componentState.regions} />
            </CCardBody>
        </CCard>
    )
}

export default RegionTab;