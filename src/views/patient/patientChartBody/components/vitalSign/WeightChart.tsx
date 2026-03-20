import { useState, useEffect } from 'react';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import { ChartHeader } from './ChartHeader';
import { WeightChartModal } from './WeightChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';

interface WeightChartState {
    values: number[],
    date: string[],
    time: string[],
    unit: string,
    weightData: PatientVital[],
    modalReady: boolean
}

export const WeightChart = ({patientId, vitalRange, dateFormat, timeFormat, patientVital, isCollapsed}: ChartProps) => {

    const initialState: WeightChartState = {
        values: [],
        date: [],
        time: [],
        unit: "",
        weightData: [],
        modalReady: false
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const getWeightData = async () => {
            if (!patientId) {
                return;
            }

            const Weightdata = patientVital;

            if (Weightdata && Weightdata.length) {
                const length = Weightdata.length >= 5 ? -5 : -Weightdata.length;
                Weightdata.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const values = Weightdata.slice(length).map((element) => element.value);
                const dates = Weightdata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = Weightdata.slice(length).map((element) => moment.utc(element.recordedDate).local().format(timeFormat));

                handleMultipleChange({
                    values: values,
                    date: dates,
                    time: times,
                    unit: Weightdata.slice(-1)[0].unit,
                    weightData: Weightdata,
                    modalReady: true
                });
            } else {
                handleMultipleChange({
                    modalReady: true
                })
            }

        }
        getWeightData();
    }, [patientId, dateFormat, timeFormat]);
      
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.values.slice(-1)[0]}
                    color="black"
                    label="Weight"
                    len={componentState.values.length}
                    unit={componentState.unit}
                    date={componentState.date.slice(-1)[0]}
                    time={componentState.time.slice(-1)[0]}
                />
                { !isCollapsed && (
                    <BaseChart 
                        values={componentState.values} 
                        dates={componentState.date} 
                        times={componentState.time}
                        label="Weight" 
                        height="80%" 
                        color={Array(componentState.values.length).fill("#000000")}
                        textSize={10}
                    />
                )}
            </div>
            {
                componentState.modalReady &&
                <WeightChartModal
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.weightData}
                />
            }
        </>
    )
}