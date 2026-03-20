import { useState, useEffect } from 'react';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import configData from "../../../../../config.json";
import { ChartHeader } from './ChartHeader';
import { RespirationChartModal } from './RespirationChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';

interface RespirationChartState {
    values: number[],
    date: string[],
    time: string[],
    color: string[],
    highCritical: number,
    lowCritical: number,
    assessment: string,
    unit: string,
    respirationData: PatientVital[],
    modalReady: boolean
}

export const RespirationChart = ({patientId, dateFormat, timeFormat, vitalRange, patientVital, isCollapsed}: ChartProps) => {
    
    const initialState: RespirationChartState = {
        values: [],
        date: [],
        time: [],
        color: [],
        highCritical: 0,
        lowCritical: 0,
        assessment: "",
        unit: "",
        respirationData: [],
        modalReady: false
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const getRespirationData = async () => {
            if (!patientId) {
                return;
            }

            const Respirationdata = patientVital;
            
            if (Respirationdata && Respirationdata.length) {
                Respirationdata.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const length = Respirationdata.length >= 5 ? -5 : -Respirationdata.length;
                const values = Respirationdata.slice(length).map((element) => element.value);
                const dates = Respirationdata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = Respirationdata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(timeFormat));

                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.RESPIRATORY);
                vital_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                const assessment = vital_range.filter((element) => (
                    element.lowValue <= Respirationdata.slice(-1)[0].value! && 
                    element.highValue > Respirationdata.slice(-1)[0].value!
                ))[0]?.vitalLabel;
                const color = Respirationdata.slice(length).map((data) => vital_range.filter((element) => (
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
                    unit: Respirationdata.slice(-1)[0].unit,
                    respirationData: Respirationdata,
                    modalReady: true
                });
            } else {
                const vital_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.RESPIRATORY);
                vital_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);
                handleMultipleChange({
                    modalReady: true,
                    date: [moment().format(dateFormat), moment().format(dateFormat)],
                    time: [moment().format(timeFormat), moment().format(timeFormat)],
                    highCritical: vital_range.slice(-1)[0].lowValue,
                    lowCritical: vital_range[0].highValue,
                })
            }
        }
        if(vitalRange.length) {
            getRespirationData();
        }
    }, [patientId, dateFormat, timeFormat, vitalRange]);
      
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.values.slice(-1)[0]}
                    color={componentState.color.slice(-1)[0]}
                    len={componentState.values.length}
                    label="Respiration"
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
                        label="Respiration" 
                        height="80%" 
                        color={componentState.color}
                        textSize={20}
                    />
                )}
            </div>
            {
                componentState.modalReady && visible &&
                <RespirationChartModal
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.respirationData}
                />
            }
        </>
    )
}