import { CCol, CRow, CTooltip } from "@coreui/react-pro"
import { LabelDetail } from "services/OperationService"
import { truncateString } from "./utils"

interface HeatMapProps {
    data: LabelDetail[]
}

export const HeatMap = ({data}: HeatMapProps) => {

    const valueArray = data.map(d => d.detail.map(value => value.value))
    const maxValue = Math.max(...valueArray.flat())

    return (
        <div>
            <CRow className="rth-graph">
                <CCol xs={2} className="px-1" style={{ borderRight: "1px black solid" }}>
                    {
                        data.map((el, i, arr) => (
                            <CTooltip content={el.label}>
                                <div className="line-clamp one" style={{ minHeight: "20px", marginBottom: i !== arr.length - 1 ? "6px" : 0, width: "100%", lineHeight: "20px", textAlign: "right" }}>{truncateString(el.label, 10)}</div>
                            </CTooltip>
                        ))
                    }
                </CCol>
                <CCol xs={10} className="h-100 px-1">
                    {
                        data.map(({detail}, i, arr) => (
                            <div className="w-100 d-flex flex-row">
                            {
                                detail.map(e => e.value > 0 ? (
                                    <div 
                                        style={{ 
                                            width: `calc(100%/11)`,
                                            backgroundColor: `rgba(32, 172, 109, ${.8 * (e.value / maxValue) + .2})`,
                                            marginBottom: "6px",
                                            minHeight: "20px",
                                            marginLeft: "2px",
                                            marginRight: "2px",
                                            textAlign: "center",
                                            borderRadius: "4px",
                                            lineHeight: "20px"
                                        }}
                                    >{e.value}</div>
                                ) : (
                                    <div 
                                        style={{ 
                                            width: `calc(100%/11)`,
                                            marginBottom: "6px",
                                            minHeight: "20px",
                                            marginLeft: "2px",
                                            marginRight: "2px",
                                            textAlign: "center",
                                            borderRadius: "4px"
                                        }}
                                    ></div>
                                ))
                            }
                        </div>
                        ))
                    }
                </CCol>
            </CRow>
            <CRow className="rth-axis overflow-scroll">
                <CCol className="h-100 px-1 text-center" xs={2} style={{ fontSize: "12px" }}>
                    {/* <b>Days Before RTH:</b> */}
                </CCol>
                <CCol className="h-100 px-1" xs={10} style={{ fontSize: "10px" }}>
                    <div className="w-100 d-inline-flex" style={{ fontWeight: "bold", textAlign: "center" }}>
                    <div style={{
                            width: `calc(100%/11)`,
                            minHeight: "20px",
                        }}>
                            0-9
                        </div>
                        <div style={{
                                width: `calc(100%/11)`,
                                minHeight: "20px",
                        }}>
                            10-19
                        </div>
                        <div style={{
                            width: `calc(100%/11)`,
                            minHeight: "20px",
                        }}>
                            20-29
                        </div>
                        <div style={{
                              width: `calc(100%/11)`,
                              minHeight: "20px",
                        }}>
                            30-39
                        </div>
                        <div style={{
                          width: `calc(100%/11)`,
                          minHeight: "20px",
                        }}>
                            40-49
                        </div>
                        <div style={{
                              width: `calc(100%/11)`,
                              minHeight: "20px",
                        }}>
                            50-59
                        </div>
                        <div style={{
                             width: `calc(100%/11)`,
                             minHeight: "20px",
                        }}>
                            60-69
                        </div>
                        <div style={{
                             width: `calc(100%/11)`,
                             minHeight: "20px",
                        }}>
                            70-79
                        </div>
                        <div style={{
                            width: `calc(100%/11)`,
                            minHeight: "20px",
                        }}>
                            80-89
                        </div>
                        <div style={{
                           width: `calc(100%/11)`,
                           minHeight: "20px",
                        }}>
                            90-99
                        </div>
                        <div style={{
                           width: `calc(100%/11)`,
                           minHeight: "20px",
                        }}>
                            ≥100
                        </div>
                    </div>
                </CCol>
            </CRow>
        </div>
    )

}