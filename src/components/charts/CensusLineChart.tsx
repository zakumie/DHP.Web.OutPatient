import { CChartLine } from "@coreui/react-chartjs";
import { memo } from "react";

interface LineChartProps {
    totals: Record<string, number>;
    title?: string;
    displayYear?: boolean;
}

const CensusLineChart: React.FC<LineChartProps> = memo(({totals, title, displayYear}) => {

    return (
        <CChartLine
            style={{ width: "100%", height: '350px', display: "flex", alignItems: "center" }}
            data={{
                labels: Object.keys(totals),
                datasets: [
                    {
                        backgroundColor: "#3BAEDA",
                        data: Object.values(totals),
                        borderColor: "#3BAEDA",
                    },
                ],
            }}
            options={{
                animation: false,
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            maxTicksLimit: 6
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                },
                maintainAspectRatio: false
            }}
            type={"line"}
        />
    );
});

export default CensusLineChart;