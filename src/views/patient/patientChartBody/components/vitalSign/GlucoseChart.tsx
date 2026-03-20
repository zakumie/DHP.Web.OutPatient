import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import { ChartHeader } from './ChartHeader';
import { GlucoseChartModal } from './GlucoseChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';
import configData from "../../../../../config.json";

interface GlucoseChartState {
    values: number[],
    date: string[],
    time: string[],
    color: string[],
    assessment: string,
    unit: string,
    glucoseData: PatientVital[],
    modalReady: boolean,
    highCritical: number,
    lowCritical: number,
}

export const GlucoseChart = ({patientId, dateFormat, timeFormat, vitalRange, patientVital, isCollapsed}: ChartProps) => {
    const initialState: GlucoseChartState = {
        values: [],
        date: [],
        time: [],
        color: [],
        assessment: "",
        unit: "",
        glucoseData: [],
        modalReady: false,
        highCritical: 0,
        lowCritical: 0
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const getGlucoseData = async () => {
            if (!patientId) {
                return;
            }

            
            const GlucoseData = patientVital;

            if (GlucoseData && GlucoseData.length) {
                GlucoseData.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const lastData = GlucoseData.slice(-5);
                const values = lastData.map((element) => element.value);
                const dates = lastData.map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = lastData.map((element) => moment.utc(element.recordedDate).local().format(timeFormat));

                const vital_range = vitalRange.filter((element) => element.typeRefId === lastData[lastData.length - 1].typeRefId);
                vital_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                const assessment = vital_range.find((element) => (
                    element.lowValue <= lastData[lastData.length - 1].value! && 
                    element.highValue >= lastData[lastData.length - 1].value!
                ))?.vitalLabel;
                const color = lastData.map((data) => vital_range.find((element) => (
                    element.lowValue <= data.value! && element.highValue > data.value!
                ))?.color!)

                handleMultipleChange({
                    values: values,
                    date: values.length === 1 ? [...dates, moment().format(dateFormat)] : dates,
                    time: values.length === 1 ? [...times, moment().format(timeFormat)] : times,
                    color: color,
                    highCritical: vital_range.slice(-1)[0].lowValue,
                    lowCritical: vital_range[0].highValue,
                    assessment: assessment!,
                    unit: lastData[lastData.length - 1].unit,
                    glucoseData: GlucoseData,
                    modalReady: true
                });
            } else {
                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.BLOOD_SUGAR);
                vital_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                handleMultipleChange({
                    modalReady: true,
                    highCritical: vital_range.slice(-1)[0].lowValue,
                    lowCritical: vital_range[0].highValue,
                    date: [moment().format(dateFormat), moment().format(dateFormat)],
                    time: [moment().format(timeFormat), moment().format(timeFormat)],
                })
            }
        }
        if(vitalRange.length) {
            getGlucoseData();
        }
    }, [patientId, dateFormat, timeFormat, vitalRange]);
      
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.values[componentState.values.length - 1]}
                    color={componentState.color[componentState.color.length - 1]}
                    len={componentState.values.length}
                    label="Glucose"
                    unit={componentState.unit}
                    date={componentState.date[componentState.date.length - 1]}
                    time={componentState.time[componentState.time.length - 1]}
                />
                { !isCollapsed && (
                    <BaseChart 
                        values={componentState.values} 
                        dates={componentState.date} 
                        highCritical={componentState.highCritical}
                        lowCritical={componentState.lowCritical}
                        times={componentState.time}
                        assessment={componentState.assessment}
                        label="Glucose" 
                        height="80%" 
                        color={componentState.color}
                        textSize={20}
                    />
                )}
            </div>
            {
                componentState.modalReady && visible &&
                <GlucoseChartModal
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.glucoseData}
                />
            }
        </>
    )
}