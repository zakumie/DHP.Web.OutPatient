import { CCard, CCardBody, CRow, CCol } from "@coreui/react-pro"
import BarChart from "../../components/charts/BarChart";
import CensusBarChart from "components/charts/CensusBarChart";
import CensusLineChart from "components/charts/CensusLineChart";
import { CardHeader } from "./WidgetStyledComponents";
import { convertMonthKeys, convertDateKeys } from "helpers/GlobalHelper";
import UniqueLineChart from "components/charts/UniqueLineChart";

interface ClosedEncounterRVUOverYearProps {
    data: Record<string, number>;
    header?: string;
    chartType?: boolean;
}

type DateObject = { [key: string]: number };

const ClosedEncounterRVUOverYear: React.FC<ClosedEncounterRVUOverYearProps> = ({ data, header, chartType }) => {
    let convertedToMonth: Record<string, number>, convertedToDate: Record<string, number>;
    if ( header === "Unique Patients Per Month") {
        convertedToMonth = convertMonthKeys(data);
    } else if (header?.includes("Over Time")) {
        const entries = Object.entries(data);
        entries.sort(([key1], [key2]) => new Date(key1).getTime() - new Date(key2).getTime());
        const sortedData: DateObject = Object.fromEntries(entries);
        convertedToDate = convertDateKeys(sortedData);
    }

    return <>
        <CCard className="d-flex flex-row" style={{ margin: '5px', minHeight: '400px', marginRight: 0, backgroundColor: '#f5f6f7' }}>
            <CCardBody style={{ padding: 5 }}>
                <CRow>
                    <CCol xs={12}>
                        <CardHeader style={{textAlign: "center"}}>{header ?? "Closed Encounter wRVU"}</CardHeader>
                    </CCol>
                </CRow>
                <CRow style={{ margin: 0, padding: 0, borderRadius: '5px' }}>
                    <CCol xs={12} style={{ margin: 0, paddingRight: 0 }}>
                        <div style={{ backgroundColor: '#fff' }}>
                            <div style={{ padding: '10px', height: '383px' }}>
                                {
                                    header ? (chartType ? ((header === "Unique Patients Per Month") ? <UniqueLineChart totals={convertedToMonth!} title={header ? "" : "Total wRVU"} displayYear /> 
                                            : <CensusLineChart totals={convertedToDate!} title={header ? "" : "Total wRVU"} displayYear />)
                                        : <CensusBarChart totals={data} title={header ? "" : "Total wRVU"} displayYear />)
                                    : <BarChart totals={data} title="Total wRVU" displayYear />
                                }
                            </div>
                        </div>
                    </CCol>
                </CRow>
            </CCardBody>
        </CCard>
    </>
}

export default ClosedEncounterRVUOverYear