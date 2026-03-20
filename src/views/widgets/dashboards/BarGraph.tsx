import { CCol, CRow, CTooltip } from "@coreui/react-pro"
import configData from "config.json"
import { LabelDetail } from "services/OperationService"
import { truncateString } from "./utils"

interface BarGraphProps {
    data: LabelDetail[]
    xAxis?: string
    yAxis?: string
    onClick?: (...args: any[]) => void
}

export const BarGraph = ({data, xAxis, yAxis, onClick}: BarGraphProps) => {

    const sumOfData = data.map(d => d.detail.map(value => value.value).reduce((partialSum, a) => partialSum + a, 0))
    const maxValue = sumOfData.length > 0 ? Math.max(...sumOfData) : 0

    return (
        <div>
            <CRow className="rth-graph">
                {
                    yAxis &&
                    <CCol className="d-flex flex-column justify-content-center h-100" style={{ minHeight: "80px" }} xs={1}><div>{yAxis}</div></CCol>
                }
                <CCol xs={2} className="px-1" style={{ borderRight: "1px black solid" }}>
                    {
                        data.map((el, i, arr) => (
                            <CTooltip content={el.label} key={i}>
                                <div className="line-clamp one w-100" style={{ lineHeight: "16px", marginBottom: "6px", fontSize: "12px", textAlign: "right" }}>{truncateString(el.label, 10)}</div>
                            </CTooltip>
                        ))
                    }
                </CCol>
                <CCol xs={yAxis ? 9 : 10} className="h-100">
                    {
                        data.map(({detail}, i, arr) => (
                            <div className="w-100 d-flex flex-row" style={{ marginBottom: i !== arr.length - 1 ? "6px" : "6px", height: "16px", paddingTop: "2px", paddingBottom: "2px" }}>
                                {
                                    detail.map(e => maxValue === 0 ? <></> : (
                                        <CTooltip content={`${e.key.toUpperCase()} - ${data[i].label} - ${e.value}`}>
                                            <div 
                                                style={{ 
                                                    width: `${e.value / maxValue * 100}%`,
                                                    backgroundColor: configData.PATIENT_CARE_TYPE_COLORS[configData.PATIENT_CARE_TYPES[e.key.toUpperCase() as keyof typeof configData.PATIENT_CARE_TYPES] as keyof typeof configData.PATIENT_CARE_TYPE_COLORS],
                                                    cursor: onClick ? "pointer" : "inherit"
                                                }}
                                                onClick={onClick ? () => onClick(e.key.toUpperCase()) : undefined}
                                            ></div>
                                        </CTooltip>
                                    ))
                                }
                            </div>
                        ))
                    }
                </CCol>
            </CRow>
            <CRow className="overflow-scroll">
                <CCol xs={yAxis ? { span: 9, offset: 3 } : { span: 10, offset: 2 }} className="d-flex align-items-center justify-content-between rth-axis">
                    <div>
                        0
                    </div>
                    <div>
                        {maxValue / 2}
                    </div>
                    <div>
                        {maxValue}
                    </div>
                </CCol>
            </CRow>
            {
                xAxis &&
                <CRow>
                    <CCol xs={{ span: 10, offset: 2 }} className="d-flex align-items-center justify-content-center">
                        <div>
                            {xAxis}
                        </div>
                    </CCol>
                </CRow>
            }
        </div>
    )

}