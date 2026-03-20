import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import configData from "../../../../../config.json";
import { ChartHeader } from './ChartHeader';
import { HeartRateChartModal } from './HeartRateChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';

interface HeartRateChartState {
    values: number[],
    date: string[],
    time: string[],
    color: string[],
    highCritical: number,
    lowCritical: number,
    assessment: string,
    unit: string,
    heartRateData: PatientVital[],
    modalReady: boolean
}

export const HeartRateChart = ({patientId, dateFormat, timeFormat, vitalRange, patientVital, isCollapsed}: ChartProps) => {
   
    const initialState: HeartRateChartState = {
        values: [],
        date: [],
        time: [],
        color: [],
        highCritical: 0,
        lowCritical: 0,
        assessment: "",
        unit: "",
        heartRateData: [],
        modalReady: false
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const getHeartRateData = async () => {
            if (!patientId) {
                return;
            }
            

            const heartratedata = patientVital;            
            
            if (heartratedata && heartratedata.length) {
                heartratedata.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const length = heartratedata.length >= 5 ? -5 : -heartratedata.length;
                const values = heartratedata.slice(length).map((element) => element.value);
                const dates = heartratedata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = heartratedata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(timeFormat));

                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.HEART_RATE);
                vital_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                const assessment = vital_range.filter((element) => (
                    element.lowValue <= heartratedata.slice(-1)[0].value! && 
                    element.highValue > heartratedata.slice(-1)[0].value!
                ))[0]?.vitalLabel;
                const color = heartratedata.slice(length).map((data) => vital_range.filter((element) => (
                    element.lowValue <= data.value! && element.highValue > data.value!
                ))[0]?.color)

                handleMultipleChange({
                    values: values,
                    date: values.length === 1 ? [...dates, moment().format(dateFormat)] : dates,
                    time: values.length === 1 ? [...times, moment().format(timeFormat)] : times,
                    color: color,
                    highCritical: vital_range.slice(-1)[0].lowValue,
                    lowCritical: vital_range[0].highValue,
                    assessment: assessment,
                    unit: heartratedata.slice(-1)[0].unit,
                    heartRateData: heartratedata,
                    modalReady: true
                });
            } else {
                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.HEART_RATE);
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
            getHeartRateData();
        }
    }, [patientId, dateFormat, timeFormat, vitalRange]);
      
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.values.slice(-1)[0]}
                    color={componentState.color.slice(-1)[0]}
                    len={componentState.values.length}
                    label="Heart Rate"
                    unit={componentState.unit}
                    date={componentState.date.slice(-1)[0]}
                    time={componentState.time.slice(-1)[0]}
                />
                { !isCollapsed && (
                    <BaseChart 
                        values={componentState.values} 
                        dates={componentState.date} 
                        times={componentState.time}                 
                        highCritical={componentState.highCritical}
                        lowCritical={componentState.lowCritical}
                        assessment={componentState.assessment}
                        label="Heart Rate" 
                        height="80%" 
                        color={componentState.color}
                        textSize={20}
                    />
                )}
            </div>
            {
                componentState.modalReady && visible &&
                <HeartRateChartModal
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.heartRateData}
                />
            }
        </>
    )
}