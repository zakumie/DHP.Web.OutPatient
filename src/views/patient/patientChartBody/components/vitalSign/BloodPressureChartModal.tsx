import { useDispatch } from 'react-redux';
import { useState, useEffect, useRef } from 'react';
import { CModal, CModalBody, CModalFooter, CRow, CCol, CButton, CButtonGroup } from '@coreui/react-pro';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import moment from 'moment';
import {t} from 'i18next';

import { ChartModalProps } from "./VitalSignChart.type";
import PatientVitalsService, { PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import configData from "../../../../../config.json";
import { useMultiState } from '../../../../../hooks/useMultiState';
import { ModalHeader } from 'components/modals/ModalHeader';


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
    unit: string
}

export const BloodPressureChartModal = ({patientId, dateFormat, timeFormat, vitalRange, visible, onClose, preloadedVitals }: ChartModalProps) => {
    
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
        unit: ""
    }

    const {componentState, handleMultipleChange} = useMultiState(initialState);
    const [endDate, setEndDate] = useState(moment(Date.now()).toDate());
    const [startDate, setStartDate] = useState(moment(Date.now()).subtract(30, 'days').toDate());

    const dispatch = useDispatch();
    const firstUpdate = useRef(false);

    const getBloodPressureData = async (preloadedVitals?: PatientVital[]) => {
        if (!patientId) {
            return;
        }
        

        const systolic_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.SYSTOLIC);
        const diastolic_range = vitalRange.filter((element) => element.typeRefId === configData.VITALS.DIASTOLIC);
        systolic_range.sort((a, b) => a.lowValue < b.lowValue ? 1 : -1);
        diastolic_range.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1);

        handleMultipleChange({
            highCritical: systolic_range[0].lowValue,
            lowCritical: diastolic_range[0].highValue
        });

        const patientVitalService = new PatientVitalsService();
        let bloodpressuredata: PatientVital[]
        if (preloadedVitals) {
            bloodpressuredata = preloadedVitals
        } else {
            bloodpressuredata = await patientVitalService.GetPatientVitalsByType(patientId, startDate, endDate, VitalSignType.BloodPressure);
        }
        if (bloodpressuredata && bloodpressuredata.length) {
            bloodpressuredata.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
            const sysValue = bloodpressuredata.map((element) => element.systolicValue!);
            const diasValue = bloodpressuredata.map((element) => element.diastolicValue!);
            const dates = bloodpressuredata.map((element) => moment.utc(element.recordedDate).local().format(dateFormat));
            const times = bloodpressuredata.map((element) => moment.utc(element.recordedDate).local().format(timeFormat));
            
            const systolic_assessment = systolic_range.filter((element) => (
                element.lowValue <= bloodpressuredata.slice(-1)[0].systolicValue! && 
                element.highValue > bloodpressuredata.slice(-1)[0].systolicValue!
            ))[0]?.vitalLabel;
            const systolicColor = bloodpressuredata.map((bpdata) => systolic_range.filter((element) => (
                element.lowValue <= bpdata.systolicValue! && element.highValue >= bpdata.systolicValue!
            ))[0]?.color)

            const diastoic_assessment = diastolic_range.filter((element) => (
                element.lowValue <= bloodpressuredata.slice(-1)[0].diastolicValue! && 
                element.highValue > bloodpressuredata.slice(-1)[0].diastolicValue!
            ))[0]?.vitalLabel;
            const diastolicColor = bloodpressuredata.map((bpdata) => diastolic_range.filter((element) => (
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
                unit: bloodpressuredata.slice(-1)[0].unit
            });
        } else {
            handleMultipleChange({
                systolicValue: [],
                diastolicValue: [],
                date: [moment().format(dateFormat), moment().format(dateFormat)],
                time: [moment().format(timeFormat), moment().format(dateFormat)],
                systolicColor: [],
                diastolicColor: [],
                systolic_assessment: "",
                diastolic_assessment: "",
                unit: ""                    
            });
        }
    }

    useEffect(() => {
        if (vitalRange.length && preloadedVitals) {
            if (firstUpdate.current) {
                getBloodPressureData();
            } else {
                firstUpdate.current = true
                getBloodPressureData(preloadedVitals);
            }
        }
    }, [patientId, dateFormat, timeFormat, vitalRange, startDate, endDate, preloadedVitals]);

    const onBackClick = () => {
        const nextEndDate = startDate;
        setEndDate(nextEndDate)
        setStartDate(moment(startDate).subtract(30, 'days').toDate())
    }
    const onForwardClick = () => {
        const nextStartDate = endDate;
        setStartDate(nextStartDate)
        setEndDate(moment(endDate).add(30, 'days').toDate())
    }
      
    return (
        <CModal size="xl" alignment="center" visible={visible} onClose={onClose} >
            <ModalHeader titleCode="progressnote.labels.vitalsigns"/>
            <CModalBody>
                <CRow>
                    <CCol md={8} style={{fontWeight: "bold", fontSize: "20px"}}>{`${t("progressnote.labels.bloodpressurepdf")} (${componentState.systolicValue.length})`}</CCol>
                    <CCol md={4}>
                        <CButtonGroup role="group" aria-label="Basic example">
                            <CButton className='date-change-button' onClick={onBackClick}><ArrowBackIosIcon /></CButton>
                            <CButton className='date-change-button'>{moment(startDate).local().format(dateFormat)} - {moment(endDate).local().format(dateFormat)}</CButton>
                            <CButton className='date-change-button' onClick={onForwardClick}><ArrowForwardIosIcon /></CButton>
                        </CButtonGroup>
                    </CCol>
                </CRow>
                <CRow>
                <BaseChart 
                    values={componentState.systolicValue} 
                    dates={componentState.date} 
                    times={componentState.time} 
                    highCritical={componentState.highCritical}
                    assessment={componentState.systolic_assessment}
                    label={t("progressnote.labels.bloodpressurepdf")}
                    height="250px"
                    color={componentState.systolicColor}
                    textSize={10}
                    displayY={true}
                />
                <BaseChart 
                    values={componentState.diastolicValue} 
                    dates={componentState.date} 
                    times={componentState.time} 
                    lowCritical={componentState.lowCritical}
                    assessment={componentState.diastolic_assessment}
                    label={t("progressnote.labels.bloodpressurepdf")}
                    height="350px"
                    color={componentState.diastolicColor}
                    textSize={20}
                    displayX={true}
                    displayY={true}
                />
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton 
                    color="secondary" 
                    onClick={onClose}
                >
                    {t("global.buttons.text.close")}
                </CButton>
            </CModalFooter>
        </CModal>
    )
}