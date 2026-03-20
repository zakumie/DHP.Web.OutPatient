import { useEffect, useState } from "react"

interface DistributionBarGraphProps {
    values: Record<string, number>
}

export const DistributionBarGraph = ({ values }: DistributionBarGraphProps) => {

    const [maximumValue, setMaximumValue] = useState(0);

    useEffect(() => {
        setMaximumValue(Math.max(...Object.values(values)))
    }, [values])

    return (
        <div className="h-100 mb-2 w-100" style={{ overflowX: "scroll", whiteSpace: "nowrap" }}>
            {
                Object.keys(values).map((key, i, arr) => (
                    <div key={i} className="h-100 d-inline-block" style={{ marginRight: i !== arr.length - 1 ? "20px" : 0 }}>
                        <div className="text-center" style={{ color: "#5D738C" }}>{values[key]}</div>
                        <div className="position-relative" style={{ width: "45px", backgroundColor: "#F2F3F4", height: "80%", borderRadius: "5px", margin: "8px 0" }}>
                            <div className="position-absolute" style={{ width: "45px", backgroundColor: "#36BC9B", height: `${values[key]/maximumValue * 100}%`, borderRadius: "5px", bottom: 0 }}></div>
                        </div>
                        <div className="fw-bold text-center" style={{ color: "#5D738C" }}>{key}</div>
                    </div>
                ))
            }
        </div>
    )

}