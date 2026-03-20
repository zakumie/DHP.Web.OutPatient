import { CChartBar } from "@coreui/react-chartjs"
import { DashboardGraph, useDashboardGraph } from "./utils"
import { TooltipItem, ChartTypeRegistry, Tick, ScriptableScaleContext } from 'chart.js';
import { DashboardDateType } from "services/OperationService";
import { memo } from "react";

interface TotalEncountersHistoryGraphProps {
    totals: Record<string, Record<string, number>>;
    startDate: string;
    updateStartDate: (date: Date) => void;
    isCollapsed: boolean;
    isLoading: boolean;
    isDashboardLoading: boolean;
    dateType: DashboardDateType;
    disableBreakDownSelector?:  boolean;
}

export const TotalEncountersHistoryGraph = memo(({totals, startDate, updateStartDate, isCollapsed, isLoading, isDashboardLoading, dateType, disableBreakDownSelector}: TotalEncountersHistoryGraphProps) => {

    const { graphRef, start, offset, stepTransition, handleBackChevronClick, handleForwardChevronClick } = useDashboardGraph(totals, isCollapsed)

    return (
        <DashboardGraph
            title="Total Encounters"
            isLoading={isLoading}
            start={start}
            offset={offset}
            stepTransition={stepTransition}
            handleBackChevronClick={handleBackChevronClick}
            handleForwardChevronClick={handleForwardChevronClick}
            totals={totals}
            updateStartDate={updateStartDate}
            startDate={startDate}
            isDashboardLoading={isDashboardLoading}
            graphStyle={{ borderTopRightRadius: 0 }}
            dateType={dateType}
            disableBreakDownSelector={disableBreakDownSelector}
        >
            <CChartBar
                style={{ height: "150px" }}
                ref={graphRef}
                data={{
                    labels: Object.keys(totals).slice(start, start + stepTransition),
                    datasets: [{
                        label: "Completed",
                        data: Object.entries(totals).slice(start, start + stepTransition).map(entry => entry[1]["Completed"]),
                        backgroundColor: "#36BC9B",
                        hoverBackgroundColor: "#36BC9B",
                        borderRadius: 5
                    }, {
                        label: "Unsigned",
                        data: Object.entries(totals).slice(start, start + stepTransition).map(entry => -entry[1]["Unsigned"]),
                        backgroundColor: "#ED5466",
                        hoverBackgroundColor: "#ED5466",
                        borderRadius: 5
                    }, {
                        label: "Missing Notes",
                        data: Object.entries(totals).slice(start, start + stepTransition).map(entry => -entry[1]["MissingNotes"]),
                        backgroundColor: "#F6BB43",
                        hoverBackgroundColor: "#F6BB43",
                        borderRadius: 5
                    }]
                }}
                options={{
                    animation: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            enabled: false,
                            callbacks: {
                                label(tooltipItem: TooltipItem<keyof ChartTypeRegistry>) {
                                    return `${tooltipItem.dataset.label}: ${Math.abs(tooltipItem.parsed.y)}`
                                },
                            }
                        }
                    },
                    scales:{
                        x: {
                            stacked: true,
                            ticks: {
                                display: false
                            }
                        },
                        y: {
                            ticks: {
                                callback(tickValue: string | number, index: number, ticks: Tick[]) {
                                    if (Number(tickValue.toString()) === 0) {
                                        return 0
                                    } 
                                    if (ticks.length > 7) {
                                        if (index % 2 === 0 || index === ticks.length - 1) {
                                            return Math.abs(Number(tickValue.toString()))
                                        }
                                    } else {
                                        return Math.abs(Number(tickValue.toString()))
                                    }
                                    return null
                                },
                                autoSkip: false
                            },
                            stacked: true,
                            grid: {
                                color: (context: ScriptableScaleContext) => context.tick.value === 0 ? "#666666" : "#C1DAE0"
                            },
                        }
                    },
                    responsive: true,
                    maintainAspectRatio: false
                }}
                type={"bar"}
            />
        </DashboardGraph>
    )

})