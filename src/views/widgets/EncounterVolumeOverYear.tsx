import { CCard, CCardBody, CRow, CCol } from "@coreui/react-pro"
import MonthTable from "../../components/tables/MonthTable"
import BarChart from "../../components/charts/BarChart";
import { CardHeader } from "./WidgetStyledComponents";
import { DashboardCensusType, DashboardEncounterCategory, DashboardEncounterValueType, DashboardViewType, EncounterCategoryFilter } from "../../services/OperationService";

interface EncounterVolumeOverYearProps {
    data: Record<string, number>;
    filter: EncounterCategoryFilter
}

const EncounterVolumeOverYear: React.FC<EncounterVolumeOverYearProps> = ({ data, filter }) => {

    const getTotalColHeaderName = (): string => {
        switch (filter.encounterType) {
            case DashboardEncounterValueType.Completed:
                return "Completed Encounters";
            case DashboardEncounterValueType.Unsigned:
                return "Unsigned Encounters";
        }
        return "Unsigned/Completed Encounters";
    }

    const getHeader = (): string => {
        let header: string = "";
        const separator: string = " > ";
        switch (filter.viewType) {
            case DashboardViewType.Organization:
                header += `Organization${separator}`;
                break;
            case DashboardViewType.Building:
                header += `Building${separator}`;
                break;
            case DashboardViewType.State:
                header += `State${separator}`;
                break;
            case DashboardViewType.Provider:
                header += `Provider${separator}`;
                break;
            case DashboardViewType.Region:
                header += `Region${separator}`;
                break;
        }
        if(filter.viewLabel.length > 0){
            header += filter.viewLabel + separator;
        }        
        switch (filter.cencusType) {
            case DashboardCensusType.TotalCensus:
                header += "Total Census";
                break;
            case DashboardCensusType.LTC:
                header += "LTC";
                break;
            case DashboardCensusType.SNF:
                header += "SNF";
                break;
            case DashboardCensusType.ALF:
                header += "ALF";
                break;
            case DashboardCensusType.Discharged:
                header += "Discharged";
                break;
            case DashboardCensusType.Outpatient:
                header += "Outpatient";
                break;
        }
        header += separator;
        switch (filter.encounterType) {
            case DashboardEncounterValueType.TotalEncounters:
                header += "Total Encounters";
                break;
            case DashboardEncounterValueType.Completed:
                header += "Completed";
                break;
            case DashboardEncounterValueType.Unsigned:
                header += "Unsigned";
                break;
        }

        if (filter.category !== DashboardEncounterCategory.Unset) {
            header += separator;
            switch (filter.category) {
                case DashboardEncounterCategory.Admissions:
                    header += "Admissions & H&P";
                    break;
                case DashboardEncounterCategory.AWV:
                    header += "Annual Wellness Visit";
                    break;
                case DashboardEncounterCategory.CCM:
                    header += "Chronic Care Management";
                    break;
                case DashboardEncounterCategory.FollowUps:
                    header += "Follow-Ups";
                    break;
                case DashboardEncounterCategory.Discharges:
                    header += "Discharges";
                    break;
                case DashboardEncounterCategory.LCSW:
                    header += "LCSW";
                    break;
            }
        }

        return header;
    }

    return <>
        <CCard className="d-flex flex-row" style={{ margin: '5px', minHeight: '400px', marginRight: 0, backgroundColor: '#f5f6f7' }}>
            <CCardBody style={{ padding: 5 }}>
                <CRow>
                    <CCol xs={12}>
                        <CardHeader>{getHeader()}</CardHeader>
                    </CCol>
                </CRow>
                <CRow style={{ margin: 0, padding: 0, borderRadius: '5px' }}>
                    <CCol xs={7} style={{ margin: 0, paddingRight: 0 }}>
                        <div style={{ backgroundColor: '#fff' }}>
                            <div style={{ padding: '10px', height: '383px' }}>
                                <BarChart totals={data} />
                            </div>
                        </div>
                    </CCol>
                    <CCol xs={5} style={{ margin: 0, paddingLeft: 0 }}>
                        <div style={{ backgroundColor: '#fff' }}>
                            <div style={{ padding: '10px', height: '383px' }}>
                                <MonthTable totals={data} totalColHeaderName={getTotalColHeaderName()} />
                            </div>
                        </div>
                    </CCol>
                </CRow>
            </CCardBody>
        </CCard>
    </>
}

export default EncounterVolumeOverYear