import { CChartLine } from "@coreui/react-chartjs"
import configData from "config.json"
import { Chart, ChartEvent, ActiveElement, ChartTypeRegistry, Tick, TooltipItem, ScatterDataPoint, BubbleDataPoint } from 'chart.js';
import { memo, useEffect, useRef } from "react";
import { LabelDetail } from "services/OperationService";

interface LineGraphProps {
    data: LabelDetail[]
    onClick?: (...args: any[]) => void
    countType?: string
}

export const LineGraph = memo(({data, onClick, countType}: LineGraphProps) => {

    type PatientCareTypeKey = keyof typeof configData.PATIENT_CARE_TYPES
    type PatientCareTypeColorKey = keyof typeof configData.PATIENT_CARE_TYPE_COLORS

    const graphRef = useRef<Chart>(null)

    useEffect(() => {
        if (graphRef.current && graphRef.current.config.options && graphRef.current.config.options.plugins && graphRef.current.config.options.interaction && graphRef.current.config.options.plugins.tooltip) {
            graphRef.current.config.options.plugins.tooltip.mode = "nearest"
            graphRef.current.config.options.interaction.mode = "nearest"
            graphRef.current.update()
        }
    }, [graphRef.current, data, onClick, countType])

    return (
        <CChartLine
            id="LineGraph"
            type="line"
            style={{ minHeight: "200px" }}
            ref={graphRef}
            data={{
                labels: data.map(element => element.label),
                datasets: Object.entries(configData.PATIENT_CARE_TYPES).map(ct => ({
                    label: ct[0],
                    backgroundColor: configData.PATIENT_CARE_TYPE_COLORS[configData.PATIENT_CARE_TYPES[ct[0] as PatientCareTypeKey] as PatientCareTypeColorKey],
                    borderColor: configData.PATIENT_CARE_TYPE_COLORS[configData.PATIENT_CARE_TYPES[ct[0] as PatientCareTypeKey] as PatientCareTypeColorKey],
                    data: data.map(({detail}) => {
                        const containsCareType = detail.filter(d => d.key.toUpperCase() === ct[0])
                        if (containsCareType.length > 0) {
                            return containsCareType[0].value
                        }
                        return 0
                    })
                })).filter(arr => arr.data.some(el => el !== 0))
            }}
            options={{
                onClick(_: ChartEvent, elements: ActiveElement[], chart: Chart<keyof ChartTypeRegistry, (number | ScatterDataPoint | BubbleDataPoint | null)[], unknown>) {
                    if (elements.length > 0) {
                        const datasetIndex = elements[0].datasetIndex
                        if (chart.data.datasets.length > datasetIndex) {
                            const selectedCareType = chart.data.datasets[datasetIndex].label
                            if (selectedCareType && onClick) {
                                onClick(selectedCareType)
                            }                        
                        }
                    }
                },
                onHover(event: ChartEvent, elements: ActiveElement[], chart: Chart<keyof ChartTypeRegistry, (number | ScatterDataPoint | BubbleDataPoint | null)[], unknown>) {
                    if (event.native && event.native.target) {
                        const targetElement = event.native.target as HTMLElement
                        if (elements.length > 0) {
                            const datasetIndex = elements[0].datasetIndex
                            if (chart.data.datasets.length > datasetIndex) {
                                const selectedCareType = chart.data.datasets[datasetIndex].label
                                if (selectedCareType && onClick) {
                                    targetElement.style.cursor = "pointer"
                                    return;
                                }                         
                            }
                        }
                        targetElement.style.cursor = "default"
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            maxTicksLimit: 6
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ...(countType && {ticks: {
                            callback(tickValue: string | number, index: number, ticks: Tick[]) {
                                return tickValue + countType
                            },
                        }})
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'nearest', // Show tooltip for the nearest point,
                        position: "nearest",
                        intersect: true,
                        ...(countType && { callbacks: {
                            label(tooltipItem: TooltipItem<keyof ChartTypeRegistry>) {
                                return tooltipItem.dataset.label + ": " + tooltipItem.dataset.data[tooltipItem.dataIndex] + countType
                            },
                        } })
                    }
                },
                interaction: {
                    mode: "nearest",
                    intersect: true
                },
                maintainAspectRatio: false,
            }}
        />
    )

})