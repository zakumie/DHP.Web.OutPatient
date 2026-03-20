import { useState, useEffect } from 'react';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import configData from "../../../../../config.json";
import { ChartHeader } from './ChartHeader';
import { TemperatureChartModal } from './TemperatureChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';

interface TemperatureChartState {
    values: number[],
    date: string[],
    time: string[],
    color: string[],
    highCritical: number,
    lowCritical: number,
    assessment: string,
    unit: string,
    temperatureData: PatientVital[],
    modalReady: boolean
}

export const TemperatureChart = ({patientId, dateFormat, timeFormat, vitalRange, patientVital, isCollapsed}: ChartProps) => {
    
    const initialState: TemperatureChartState = {
        values: [],
        date: [],
        time: [],
        color: [],
        highCritical: 0,
        lowCritical: 0,
        assessment: "",
        unit: "",
        temperatureData: [],
        modalReady: false
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const getTemperatureData = async () => {
            if (!patientId) {
                return;
            }

            const Temperaturedata = patientVital;

            if (Temperaturedata && Temperaturedata.length) {
                Temperaturedata.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const length = Temperaturedata.length >= 5 ? -5 : -Temperaturedata.length;
                const values = Temperaturedata.slice(length).map((element) => element.value);
                const dates = Temperaturedata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = Temperaturedata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(timeFormat));

                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.TEMPERATURE);
                vital_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                const assessment = vital_range.filter((element) => (
                    element.lowValue <= Temperaturedata.slice(-1)[0].value! && 
                    element.highValue > Temperaturedata.slice(-1)[0].value!
                ))[0]?.vitalLabel;
                const color = Temperaturedata.slice(length).map((data) => vital_range.filter((element) => (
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
                    unit: Temperaturedata.slice(-1)[0].unit,
                    temperatureData: Temperaturedata,
                    modalReady: true
                });
            } else {
                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.TEMPERATURE);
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
            getTemperatureData();
        }
    }, [patientId, dateFormat, timeFormat, vitalRange]);
      
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.values.slice(-1)[0]}
                    color={componentState.color.slice(-1)[0]}
                    len={componentState.values.length}
                    label="Temperature"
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
                        label="Temperature" 
                        height="80%" 
                        color={componentState.color}
                        textSize={20}
                    />
                )}
            </div>
            {
                componentState.modalReady && visible &&
                <TemperatureChartModal
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.temperatureData}
                />
            }
        </>
    )
}