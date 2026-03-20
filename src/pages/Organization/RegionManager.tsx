import { CCardBody, CCard } from "@coreui/react-pro"
import { useEffect } from "react"
import Grid from "../../components/grid/Grid";
import ActionButton from "../../components/buttons/ActionButton";
import { useSelector } from "react-redux";
import { RootState } from "../../reducers";
import OrganizationService, { EmployedByOrgRegion } from "../../services/OrganizationService";
import { User } from "../../services/AdministrationService";
import { t } from "i18next";
import { useMultiState } from "../../hooks/useMultiState";
import EditIcon from '@mui/icons-material/Edit';
import NewRegion from "../../views/facility/region/NewRegion";
import EditRegion from "../../views/facility/region/EditRegion";
import {ErrorAlert} from "../../components/errorAlert/ErrorAlert";

const RegionManager = () => {

    const initialState = {
        regions: [] as EmployedByOrgRegion[],
        selectedRegion: null as EmployedByOrgRegion | null,
        isLoaded: false,
        error: null as Error | null,
    }

    const organizationService = new OrganizationService();
    const connectedUser:User = useSelector((state: RootState) => state.auth.user);

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const columns = [
        { key: 'regionName', label: t('regionmanager.labels.name'), _style: { width: '15%' } },
        { key: 'description', label: t('regionmanager.labels.description'), filter: false, sorter: false, _style: { width: 'auto' } },
        { key: 'actions', label: t('global.grids.header.actions'), filter: false, sorter: false, _style: { width: '5%' }}
    ]

    async function FetchRegionData() {
        handleMultipleChange({
            isLoaded: false,
            error: null,
        });

        try {
            const regions = await organizationService.GetEmployedByOrgRegions(connectedUser.orgid, true);
            handleMultipleChange({
                regions: regions
            });
        } catch (error: any) {
            const newError = new Error('Can not fetch region data', { cause: error });
            console.error(newError);
            handleMultipleChange({ error: newError });
        } finally {
            handleIndividualChange(true, "isLoaded");
        }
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
        description: (item: EmployedByOrgRegion) => { return <td>{(item.description ?? "")}</td> },
        actions: (item: EmployedByOrgRegion) => { return getActions(item); }
    };

    return (
        <CCard className="min-vh-100-calc tab-container-height">
            <CCardBody>
                <NewRegion fetchData={FetchRegionData} orgId={connectedUser.orgid} />
                {componentState.isLoaded ? <EditRegion visible={componentState.selectedRegion != null} fetchData={FetchRegionData} handleClose={() => handleIndividualChange(null, "selectedRegion")} region={componentState.selectedRegion} /> : null }
                {componentState.error ? <ErrorAlert error={componentState.error} /> : null}
                <Grid inputClassName="table-regions sticky-header" sortingColumn="name" sortingDirection="asc" loading={!componentState.isLoaded} columns={columns} scopedColumns={scopedColumns} items={componentState.regions} />
            </CCardBody>
        </CCard>
    )
}

export default RegionManager;