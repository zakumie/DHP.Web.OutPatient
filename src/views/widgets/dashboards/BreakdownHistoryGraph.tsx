import { DashboardCensusType, DashboardDateType, DashboardEncounterCategory, DashboardEncounterValueType, DashboardViewType, EncounterCategoryFilter } from "services/OperationService";
import { TooltipItem, ChartTypeRegistry, Tick, ScriptableScaleContext } from 'chart.js';
import { CChartBar } from "@coreui/react-chartjs";
import { DashboardGraph, useDashboardGraph } from "./utils";
import { memo } from "react";

interface BreakdownHistoryGraphProps {
    data: Record<string, Record<string, number>>;
    viewType: DashboardViewType,
    viewLabel?: string | null,
    cencusType: DashboardCensusType,
    encounterType: DashboardEncounterValueType,
    category: DashboardEncounterCategory,
    isTypeBreakdown: boolean;
    startDate: string;
    updateStartDate: (date: Date) => void;
    updateBreakdownType: (breakdownType: DashboardDateType) => void;
    isLoading: boolean;
    isDashboardLoading: boolean;
    breakdownType: DashboardDateType;
}

export const BreakdownHistoryGraph = memo(({
    data,
    viewType,
    viewLabel,
    cencusType,
    encounterType,
    category,
    isTypeBreakdown,
    startDate,
    updateStartDate,
    updateBreakdownType,
    isLoading, 
    isDashboardLoading,
    breakdownType
}: BreakdownHistoryGraphProps) => {

    const {         
        graphRef,
        start,
        offset,
        stepTransition,
        handleBackChevronClick,
        handleForwardChevronClick 
    } = useDashboardGraph(data, true)

    const getHeader = (): string => {
        let header: string = "";
        const separator: string = " / ";
        switch (breakdownType) {
            case DashboardDateType.CurrentMonth:
                header += `12 Month - `;
                break;
            case DashboardDateType.CurrentWeek:
                header += `12 Week - `;
                break;
        }
        switch (viewType) {
            case DashboardViewType.Organization:
                header += `Organization${separator}`;
                break;
            case DashboardViewType.Building:
                header += `Building${separator}`;
                break;
            case DashboardViewType.State:
                header += `State${separator}`;
                break;
            case DashboardViewType.Provider:
                header += `Provider${separator}`;
                break;
            case DashboardViewType.Region:
                header += `Region${separator}`;
                break;
        }
        if(viewLabel){
            header += viewLabel + separator;
        }        
        switch (cencusType) {
            case DashboardCensusType.TotalCensus:
                header += "Total Census";
                break;
            case DashboardCensusType.LTC:
                header += "LTC";
                break;
            case DashboardCensusType.SNF:
                header += "SNF";
                break;
            case DashboardCensusType.ALF:
                header += "ALF";
                break;
            case DashboardCensusType.Discharged:
                header += "Discharged";
                break;
            case DashboardCensusType.Outpatient:
                header += "Outpatient";
                break;
            case DashboardCensusType.LastSeen30Days:
                header += "Last Seen >30 Days";
                break;
        }
        header += separator;
        switch (encounterType) {
            case DashboardEncounterValueType.TotalEncounters:
                header += "Total Encounters";
                break;
            case DashboardEncounterValueType.Completed:
                header += "Completed";
                break;
            case DashboardEncounterValueType.Unsigned:
                header += "Unsigned";
                break;
        }

        if (category !== DashboardEncounterCategory.Unset) {
            header += separator;
            switch (category) {
                case DashboardEncounterCategory.Admissions:
                    header += "Admissions & H&P";
                    break;
                case DashboardEncounterCategory.AWV:
                    header += "AWV";
                    break;
                case DashboardEncounterCategory.CCM:
                    header += "CCM";
                    break;
                case DashboardEncounterCategory.FollowUps:
                    header += "Follow-Ups";
                    break;
                case DashboardEncounterCategory.Discharges:
                    header += "Discharges";
                    break;
                case DashboardEncounterCategory.LCSW:
                    header += "LCSW";
                    break;
            }
        }

        return header;
    }

    return (
        <DashboardGraph
            title={getHeader()}
            isLoading={isLoading}
            start={start}
            offset={offset}
            stepTransition={stepTransition}
            handleBackChevronClick={handleBackChevronClick}
            handleForwardChevronClick={handleForwardChevronClick}
            totals={data}
            updateStartDate={updateStartDate}
            updateBreakdownType={updateBreakdownType}
            startDate={startDate}
            isDashboardLoading={isDashboardLoading}
            graphStyle={{ borderTopRightRadius: 0 }}
            dateType={breakdownType}
        >
            <CChartBar
                style={{ height: "370px" }}
                ref={graphRef}
                data={{
                    labels: Object.keys(data).slice(start, start + stepTransition),
                    datasets: isTypeBreakdown ? [{
                        label: "H&P",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["Admissions"]),
                        backgroundColor: "#5B9BD5",
                        hoverBackgroundColor: "#5B9BD5",
                        borderRadius: 5
                    }, {
                    label: "Follow-Ups",
                    data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["FollowUps"]),
                    backgroundColor: "#4DB6AC",
                    hoverBackgroundColor: "#4DB6AC",
                    borderRadius: 5
                    }, {
                        label: "Behavioral",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["LCSW"]),
                        backgroundColor: "#A57DC2",
                        hoverBackgroundColor: "#A57DC2",
                        borderRadius: 5
                    }, {
                        label: "Discharges",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["Discharges"]),
                        backgroundColor: "#E57B8A",
                        hoverBackgroundColor: "#E57B8A",
                        borderRadius: 5
                    }, {
                        label: "AWV",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["AWV"]),
                        backgroundColor: "#F5B65C",
                        hoverBackgroundColor: "#F5B65C",
                        borderRadius: 5
                    }, {
                        label: "CCM",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["CCM"]),
                        backgroundColor: "#E7D65E",
                        hoverBackgroundColor: "#E7D65E",
                        borderRadius: 5
                    }] : [{
                        label: "Completed",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => entry[1]["Completed"]),
                        backgroundColor: "#58B46F",
                        hoverBackgroundColor: "#58B46F",
                        borderRadius: 5
                    }, {
                        label: "Unsigned",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => -entry[1]["Unsigned"]),
                        backgroundColor: "#F55B53",
                        hoverBackgroundColor: "#F55B53",
                        borderRadius: 5
                    }, {
                        label: "Missing Notes",
                        data: Object.entries(data).slice(start, start + stepTransition).map(entry => -entry[1]["MissingNotes"]),
                        backgroundColor: "#F5B65C",
                        hoverBackgroundColor: "#F5B65C",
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