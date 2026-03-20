import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import moment from 'moment';

import { ChartProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import { ChartHeader } from './ChartHeader';
import { PainLevelChartModal } from './PainLevelChartModal';
import { useMultiState } from '../../../../../hooks/useMultiState';

interface HeightChartState {
    values: number[],
    date: string[],
    time: string[],
    unit: string,
    painData: PatientVital[],
    modalReady: boolean
}

export const PainLevelChart = ({patientId, vitalRange, dateFormat, timeFormat, patientVital, isCollapsed}: ChartProps) => {
    
    const initialState: HeightChartState = {
        values: [],
        date: [],
        time: [],
        unit: "",
        painData: [],
        modalReady: false
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const getpanLevelData = async () => {
            if (!patientId) {
                return;
            }

            const panLevelData = patientVital;

            if (panLevelData && panLevelData.length) {
                const length = panLevelData.length >= 5 ? -5 : -panLevelData.length;
                panLevelData.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
                const values = panLevelData.slice(length).map((element) => element.value);
                const dates = panLevelData.slice(length).map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
                const times = panLevelData.slice(length).map((element) => moment.utc(element.recordedDate).local().format(timeFormat));
                
                handleMultipleChange({
                    values: values,
                    date: dates,
                    time: times,
                    unit: panLevelData.slice(-1)[0].unit,
                    painData: panLevelData,
                    modalReady: true
                });
            } else {
                handleMultipleChange({
                    modalReady: true
                })
            }

        }
        getpanLevelData();
    }, [patientId, dateFormat, timeFormat]);
      
    return (
        <>
            <div className="vitalchart" onClick={() => setVisible(true)}>
                <ChartHeader 
                    value={componentState.values.slice(-1)[0]}
                    color="black"
                    len={componentState.values.length}
                    label="Pain Level"
                    unit={componentState.unit}
                    date={componentState.date.slice(-1)[0]}
                    time={componentState.time.slice(-1)[0]}
                />
                { !isCollapsed && (
                    <BaseChart 
                        values={componentState.values} 
                        dates={componentState.date} 
                        times={componentState.time}
                        label="Pain Level" 
                        height="80%" 
                        color={Array(componentState.values.length).fill("#000000")}
                        textSize={10}
                        maxValue={10}
                        minValue={0}
                    />
                )}
            </div>
            {
                componentState.modalReady &&
                <PainLevelChartModal
                    patientId={patientId} 
                    dateFormat={dateFormat}
                    timeFormat={timeFormat}
                    vitalRange={vitalRange}
                    visible={visible}
                    onClose={() => setVisible(false)}
                    preloadedVitals={componentState.painData}
                />
            }
        </>
    )
}