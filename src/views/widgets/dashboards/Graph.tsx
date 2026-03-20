import { CCard, CCardBody, CCol, CRow, CSpinner } from "@coreui/react-pro"
import { CardHeader } from "../WidgetStyledComponents"
import CensusLineChart from "components/charts/CensusLineChart"
import { DistributionBarGraph } from "./DistributionBarGraph"
import { CSSProperties, memo } from "react"

export enum ChartType {
    BAR,
    LINE
}

interface GraphProps {
    data: Record<string, number> | undefined
    header: string
    chartType: ChartType
    isDashboardLoading: boolean
    graphStyle?: CSSProperties
    total?: number
}

export const Graph = memo(({data, header, chartType, isDashboardLoading, total, graphStyle}: GraphProps) => {
    return (
        <CCard className="d-flex flex-row" style={{ margin: '5px', marginRight: 0 }}>
            <CCardBody style={{ padding: 5 }} className="w-100">
                <CRow>
                    <CCol xs={12}>
                        <CardHeader style={{ paddingTop: "10px", paddingLeft: "10px", paddingRight: "10px" }}>
                            <span style={{ float: "left" }}>
                                {header}
                            </span>
                            {
                                total !== undefined &&
                                <span style={{ float: "right", color: "black" }}>
                                    Total: {total}
                                </span>
                            }
                        </CardHeader>
                    </CCol>
                </CRow>
                <CRow className="w-100" style={{ margin: 0, padding: 0, borderRadius: '5px' }}>
                    <CCol xs={12} style={{ margin: 0, paddingRight: 0 }}>
                        <div style={{ backgroundColor: '#fff' }}>
                            <div style={graphStyle ? {...graphStyle, padding: "10px"} : { height: "340px", padding: '10px' }}>
                                {
                                    data === undefined || isDashboardLoading ? <CSpinner color="primary" variant="grow" size="sm"/> :
                                    <>
                                        {
                                            chartType === ChartType.BAR && 
                                            <DistributionBarGraph values={data}/>
                                        }
                                        {
                                            chartType === ChartType.LINE && <CensusLineChart totals={data} title={header} displayYear />
                                        }
                                    </>
                                }
                            </div>
                        </div>
                    </CCol>
                </CRow>
            </CCardBody>
        </CCard>
    )

});