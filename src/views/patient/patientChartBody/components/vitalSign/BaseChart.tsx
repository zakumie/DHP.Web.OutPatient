import { CChartLine } from '@coreui/react-chartjs';
import { TooltipItem, ChartTypeRegistry } from 'chart.js';

import { BaseChartProps } from './VitalSignChart.type';

export const BaseChart = ({values, dates, times, highCritical, lowCritical, assessment, label, height, color, textSize, minValue, maxValue, displayX, displayY, width}: BaseChartProps) => {

    const getBackgroundColor = (hexColor: string) => {
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, 0.15)`
    }

    const createGradient = (ctx: any, background: boolean = false) => {
        const chart = ctx.chart;
        const { ctx: canvasCtx, chartArea } = chart;
        if (!chartArea) return;
        if (values.length === 0 || !color.length) return '#F1F3F9';
        if (values.length === 1 && color.length) return color[0];
        
        const gradient = canvasCtx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
        values.forEach((point, index) => {
            const colorVal = color[index % color.length];
            if (colorVal) {
                gradient.addColorStop(index / (values.length - 1), background ? getBackgroundColor(colorVal) : colorVal);
            } else {
                gradient.addColorStop(index / (values.length - 1), '#F1F3F9');
            }
        });
        return gradient;
    };

    const data = {
        labels: dates.map((element, index) => (index >= values.length ? '' : `${element} ${times[index]}`)),
        datasets: [
            {
                label: label,
                data: values.length > 1 ? values : [],
                pointBackgroundColor: color,
                pointBorderColor: 'white',
                pointRadius: 3,
                tension: 0.4,
                fill: true,
                borderColor: (ctx: any) => createGradient(ctx),
                backgroundColor: (ctx: any) => createGradient(ctx, true),
                order: 2
            }, {
                label: "highCritical",
                data: values.length <= 1 && highCritical ? [highCritical, highCritical] :  Array(values.length).fill(highCritical ?? 0),
                borderColor: "#D5D8DE",
                borderDash: [4, 4],
                pointRadius: 0,
                borderWidth: 1,
                hidden: highCritical !== undefined ? false : true,
                order: 1
            }, {
                label: "lowCritical",
                data: values.length <= 1 && lowCritical ? [lowCritical, lowCritical]  : Array(values.length).fill(lowCritical ?? 0),
                borderWidth: 1,
                borderColor: "#D5D8DE",
                borderDash: [4, 4],
                pointRadius: 0,
                hidden: lowCritical !== undefined ? false : true,
                order: 1
            }
        ]
    }

    return (
        <div style={{ height: 'calc(100% - 35px)' }}>
        <CChartLine
            type="line"
            data={data}
            options={{
                maintainAspectRatio: false,
                animation: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: (context: TooltipItem<keyof ChartTypeRegistry>) => {
                                return `${label}: ${context.parsed.y}`;
                            }                            
                        },
                        filter: (tooltipItem: TooltipItem<keyof ChartTypeRegistry>) => {
                            return tooltipItem.datasetIndex === 0;
                        }
                    },
                },
                scales: {
                    x: {
                        display: values.length === 0 ? false : displayX ?? false,                            
                        ticks: {
                            maxRotation: 90,
                            minRotation: 90,
                        },
                        grid: {
                            display: false
                        }   
                    },
                    y: {
                        display: displayY ?? false,
                        suggestedMax: maxValue,
                        suggestedMin: minValue,
                        grid: {
                            display: false
                        }
                    },
                }
            }}
            style={{ height: '100%', width: '100%' }}
        />
        </div>
    )
}