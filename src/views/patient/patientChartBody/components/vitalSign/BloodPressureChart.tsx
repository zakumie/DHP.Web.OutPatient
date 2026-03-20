import { useDispatch } from 'react-redux';
import { useState, useEffect } from 'react';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import configData from "../../../../../config.json";
import { ChartHeader } from './ChartHeader';
import { BloodPressureChartModal } from './BloodPressureChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';
import { CChartScatter } from '@coreui/react-chartjs';
import { TooltipItem, ChartTypeRegistry } from 'chart.js';

interface BloodPressureChartState {
    systolicValue: number[],
    diastolicValue: number[],
    date: string[],
    time: string[],
    systolicColor: string[],
    diastolicColor: string[],
    systolic_assessment: string,
    diastolic_assessment: string,
    highCritical : number,
    lowCritical: number,
    unit: string,
    bloodPressureData: PatientVital[],
    modalReady: boolean
}

export const BloodPressureChart = ({patientId, dateFormat, timeFormat, vitalRange, patientVital }: ChartProps) => {

    const initialState: BloodPressureChartState = {
        systolicValue: [],
        diastolicValue: [],
        date: [],
        time: [],
        systolicColor: [],
        diastolicColor: [],
        systolic_assessment: "",
        diastolic_assessment: "",
        highCritical: 0,
        lowCritical: 0,
        unit: "",
        bloodPressureData: [],
        modalReady: false
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {

        const getBloodPressureData = async () => {
            if (!patientId) {
                return;
            }

            const bloodpressuredata = patientVital;

            if (bloodpressuredata && bloodpressuredata.length) {            
                const length = bloodpressuredata.length >= 5 ? -5 : -bloodpressuredata.length;
                bloodpressuredata.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const sysValue = bloodpressuredata.slice(length).map((element) => element.systolicValue!);
                const diasValue = bloodpressuredata.slice(length).map((element) => element.diastolicValue!);
                const dates = bloodpressuredata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = bloodpressuredata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(timeFormat));
                const systolic_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.SYSTOLIC);
                const diastolic_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.DIASTOLIC);
                systolic_range.sort((a, b) => a.lowValue < b.lowValue ? 1 : -1);
                diastolic_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                const systolic_assessment = systolic_range.filter((element) => (
                    element.lowValue <= bloodpressuredata.slice(-1)[0].systolicValue! && 
                    element.highValue > bloodpressuredata.slice(-1)[0].systolicValue!
                ))[0]?.vitalLabel;
                const systolicColor = bloodpressuredata.slice(length).map((bpdata) => systolic_range.filter((element) => (
                    element.lowValue <= bpdata.systolicValue! && element.highValue > bpdata.systolicValue!
                ))[0]?.color)

                const diastoic_assessment = diastolic_range.filter((element) => (
                    element.lowValue <= bloodpressuredata.slice(-1)[0].diastolicValue! && 
                    element.highValue > bloodpressuredata.slice(-1)[0].diastolicValue!
                ))[0]?.vitalLabel;
                const diastolicColor = bloodpressuredata.slice(length).map((bpdata) => diastolic_range.filter((element) => (
                    element.lowValue <= bpdata.diastolicValue! && element.highValue > bpdata.diastolicValue!
                ))[0]?.color)

                handleMultipleChange({
                    systolicValue: sysValue,
                    diastolicValue: diasValue,
                    date: bloodpressuredata.length === 1 ? [...dates, moment().format(dateFormat)] : dates,
                    time: bloodpressuredata.length === 1 ? [...times, moment().format(timeFormat)] : times,
                    systolicColor: systolicColor,
                    diastolicColor: diastolicColor,
                    systolic_assessment: systolic_assessment,
                    diastolic_assessment: diastoic_assessment,
                    highCritical: systolic_range[0].lowValue,
                    lowCritical: diastolic_range[0].highValue,
                    unit: bloodpressuredata.slice(-1)[0].unit,
                    bloodPressureData: bloodpressuredata,
                    modalReady: true
                });
            } else {
                const systolic_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.SYSTOLIC);
                const diastolic_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.DIASTOLIC);
                systolic_range.sort((a, b) => a.lowValue < b.lowValue ? 1 : -1);
                diastolic_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                handleMultipleChange({
                    modalReady: true,
                    date: [moment().format(dateFormat), moment().format(dateFormat)],
                    time: [moment().format(timeFormat), moment().format(timeFormat)],
                    highCritical: systolic_range[0].lowValue,
                    lowCritical: diastolic_range[0].highValue,
                })
            }       

            
        }
        if(vitalRange.length) {
            getBloodPressureData();
        }
    }, [patientId, dateFormat, timeFormat, vitalRange]);
      
    const combinedData = componentState.systolicValue.map((systolic, index) => ({
        systolic, diastolic: componentState.diastolicValue[index],
    }));
    
    const data = {
        labels: componentState.date.map(
            (element, index) =>
            index >= combinedData.length ? '' : `${element} ${componentState.time[index]}`
        ),
        datasets: [
            {
                label: 'Systolic',
                data: componentState.systolicValue.length > 1 ? componentState.systolicValue.map((item, index) => ({ x: index, y: item })) : [],
                backgroundColor: componentState.systolicColor,
                pointBorderColor: 'white',
                pointRadius: 3,
                fill: false,
            },
            {
                label: 'Diastolic',
                data: componentState.diastolicValue.length > 1 ? componentState.diastolicValue.map((item, index) => ({ x: index, y: item })) : [],
                backgroundColor: componentState.diastolicColor,
                pointBorderColor: 'white',
                pointRadius: 3,
                fill: false,
            },
            {
                label: '',
                data: combinedData.length > 1 ? combinedData.reduce<({ x: number; y: number } | null)[]>(
                (acc, item, index) => {
                    acc.push({ x: index, y: item.systolic });
                    acc.push({ x: index, y: item.diastolic });
                    acc.push(null);
                    return acc;
                },[]) : [],
                borderColor: '#F1F3F9',
                borderWidth: 4,
                pointRadius: 0,
                showLine: true,
                fill: false,
            },
            {
                label: "highCritical",
                data: combinedData.map((_, index) => ({ x: index, y: componentState.highCritical ?? 0 })),
                borderColor: "#D5D8DE",
                borderDash: [4, 4],
                pointRadius: 0,
                borderWidth: 1,
                showLine: true,
                hidden: componentState.highCritical !== undefined ? false : true,
                order: 1
            },
            {
                label: "lowCritical",
                data: combinedData.map((_, index) => ({ x: index, y: componentState.lowCritical ?? 0 })),
                borderColor: "#D5D8DE",
                borderDash: [4, 4],
                pointRadius: 0,
                borderWidth: 1,
                showLine: true,
                hidden: componentState.lowCritical !== undefined ? false : true,
                order: 1
            }
        ],
    };
    
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.systolicValue.slice(-1)[0]}
                    color={componentState.systolicColor.slice(-1)[0]}
                    label="BP"
                    len={componentState.systolicValue.length}
                    unit={componentState.unit}
                    date={componentState.date.slice(-1)[0]}
                    time={componentState.time.slice(-1)[0]}
                    diastolic={componentState.diastolicValue.slice(-1)[0]}
                    diastolicColor={componentState.diastolicColor.slice(-1)[0]}
                />
                <div style={{ height: 'calc(100% - 35px)' }}>
                    <CChartScatter 
                        type="scatter" 
                        data={data} 
                        options={{
                            maintainAspectRatio: false,
                            animation: false,
                            plugins: {
                                legend: { display: false },
                                tooltip: {
                                    callbacks: {
                                        title: (context: TooltipItem<keyof ChartTypeRegistry>[]) => {
                                            const index = context[0].dataIndex;
                                            return `${data.labels[index]}`;
                                        },
                                        label: (context: TooltipItem<keyof ChartTypeRegistry>) => {
                                            return `${context.dataset.label}: ${context.parsed.y}`;
                                        }                   
                                    },
                                    filter: (tooltipItem: TooltipItem<keyof ChartTypeRegistry>) => {
                                        return tooltipItem.datasetIndex === 0 || tooltipItem.datasetIndex === 1;
                                    }
                                },
                            },
                            scales: {
                                x: {
                                    display:  false,                            
                                    ticks: {
                                        maxRotation: 90,
                                        minRotation: 90,
                                    },
                                    grid: {
                                        display: false
                                    }   
                                },
                                y: {
                                    display: false,
                                    grid: {
                                        display: false
                                    }
                                },
                            },
                        }} 
                        style={{ height: '100%' }}
                    />
                </div>
            </div>
            {
                componentState.modalReady && visible &&
                <BloodPressureChartModal 
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.bloodPressureData}
                />
            }
        </>
    )
}