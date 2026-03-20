import { CChartBar } from "@coreui/react-chartjs";
import { states } from "../../constants/globalConstants";

interface BarChartProps {
    totals: Record<string, number>;
    title?: string;
    displayYear?: boolean;
}

const CensusBarChart: React.FC<BarChartProps> = ({totals, title, displayYear}) => {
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
    
    const createColorArray = (inputValue: number): string[] => {
        const result: string[] = [];
        const length = backgroundColors.length;
        
        for (let i = 0; i < inputValue; i++) {
            result.push(backgroundColors[i % length]);
        }
        
        return result;
    }

    return (
        <CChartBar
            style={{ width: "100%", height: '350px', display: "flex", alignItems: "center" }}
            data={{
                labels: states.map((state) => totals[state] !== undefined ? state : undefined).filter(item => item !== undefined),
                datasets: [
                    {
                        backgroundColor: createColorArray(Object.keys(totals).length),
                        data: states.map((state) => totals[state] !== undefined ? totals[state] : null).filter(item => item !== null),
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
            }}
            type={"line"}
        />
    );
}

export default CensusBarChart;