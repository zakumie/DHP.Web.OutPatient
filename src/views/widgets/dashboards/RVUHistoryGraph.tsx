import { CChartLine } from "@coreui/react-chartjs";
import { DashboardGraph, useDashboardGraph } from "./utils";
import { DashboardDateType } from "services/OperationService";
import { memo } from "react";

interface RVUHistoryGraphProps {
    totals: Record<string, number>;
    startDate: string;
    updateStartDate: (date: Date) => void;
    isCollapsed: boolean;
    isLoading: boolean;
    isDashboardLoading: boolean;
    dateType: DashboardDateType;
    disableBreakDownSelector?: boolean;
}

export const RVUHistoryGraph = memo(({ totals, startDate, updateStartDate, isCollapsed, isLoading, isDashboardLoading, dateType, disableBreakDownSelector }: RVUHistoryGraphProps) => {

    const { graphRef, start, offset, stepTransition, handleBackChevronClick, handleForwardChevronClick } = useDashboardGraph(totals, isCollapsed)

    return (
        <DashboardGraph
            title="Completed RVU History"
            isLoading={isLoading}
            start={start}
            offset={offset}
            stepTransition={stepTransition}
            handleBackChevronClick={handleBackChevronClick}
            handleForwardChevronClick={handleForwardChevronClick}
            totals={totals}
            startDate={startDate}
            updateStartDate={updateStartDate}
            isDashboardLoading={isDashboardLoading}
            graphStyle={{ borderBottomRightRadius: 0 }}
            dateType={dateType}
            disableBreakDownSelector={disableBreakDownSelector}
        >
            <CChartLine
                ref={graphRef}
                id="RVUHistoryGraph"
                type="line"
                data={{
                    labels: Object.keys(totals).slice(start, start + stepTransition),
                    datasets: [
                        {
                            backgroundColor: "#3BAEDA",
                            data: Object.entries(totals).slice(start, start + stepTransition).map(entry => entry[1]),
                            borderColor: "#3BAEDA"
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
                            offset: true,
                            ticks: {
                                display: false
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        } 
                    },
                    responsive: true,
                    maintainAspectRatio: false
                }}
                style={{ height: "150px" }}
            />
        </DashboardGraph>
    )

})