import { CChartLine } from "@coreui/react-chartjs";
import { months } from "../../constants/globalConstants";

interface LineChartProps {
    totals: Record<string, number>;
    title?: string;
    displayYear?: boolean;
}

const LineChart: React.FC<LineChartProps> = ({totals, title, displayYear}) => {
    const backgroundColors = [
        "#107dac",
        "#107dec",
        "#107dbc",
        "#107dfc",
        "#107daa",
        "#1874cd",
        "#2073a1",
        "#0077b6",
        "#0483d0",
        "#4ea8de",
        "#82c7f4",
        "#a0d8f6",
    ];
    const currentYear: number = new Date().getFullYear();
    return (
        <CChartLine
            style={{ width: "100%", height: '350px', display: "flex", alignItems: "center" }}
            data={{
                labels: months.map((month) => totals[month] !== undefined ? month : undefined).filter(item => item !== undefined),
                datasets: [
                    {
                        backgroundColor: months.map((month, index) => totals[month] !== undefined ? backgroundColors[index] : undefined).filter(item => item !== undefined),
                        data: months.map((month) => totals[month] !== undefined ? totals[month] : null).filter(item => item !== null),
                    },
                ],
            }}
            options={{
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        text: `${title ?? currentYear}`,
                        position: "top",
                        align: "center",
                        color: "#000000",
                        font: {
                            size: 16
                        },
                        display: true
                    }
                },
                scales: {
                    x: {
                        title: {                            
                            display: displayYear,
                            text: currentYear.toString()
                        }
                    }
                }
            }}
            type={"line"}
        />
    );
}

export default LineChart;