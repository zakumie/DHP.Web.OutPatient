import { ChartHeaderProps } from "./VitalSignChart.type"

export const ChartHeader = ({value, color, len, label, unit, date, time, diastolic, diastolicColor}: ChartHeaderProps) => {
    return (
        <div style={{ display: "flex", fontSize: "10px", fontWeight: '500' }}>
            <div style={{ width: "55%" }}>
                <b style={{ color: "black" }}>{label} ({len})</b>
                <div>
                    <b style={{ color: color, fontSize: "12px" }}>{value}</b>
                    {diastolic !== undefined && (
                        <>
                            <b style={{ color: "black", fontSize: "12px" }}>/</b>
                            <b style={{ color: diastolicColor, fontSize: "12px" }}>{diastolic}</b>
                        </>
                    )}
                    <span style={{ color: "gray", fontSize: "10px" }}> {unit}</span>
                </div>
            </div>
            <div style={{ width: "45%", textAlign: "right", fontSize: "8px", color: "#757575" }}>
                <div>{date}</div>
                <div>{time}</div>
            </div>
        </div>
    )
}