import { useState } from 'react';
import { CModal, CModalBody, CModalFooter, CRow, CCol, CButton, CButtonGroup } from '@coreui/react-pro';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import {t} from "i18next";
import moment from 'moment';

import { ChartModalProps } from "./VitalSignChart.type";
import { VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import configData from "../../../../../config.json";
import { usePatientChartModalWithVitals } from './patientChartHelper';
import { ModalHeader } from 'components/modals/ModalHeader';

export const SaturationModal = ({patientId, dateFormat, timeFormat, vitalRange, visible, onClose, preloadedVitals}: ChartModalProps) => {
    
    const [endDate, setEndDate] = useState(moment(Date.now()).toDate());
    const [startDate, setStartDate] = useState(moment(Date.now()).subtract(30, 'days').toDate());
    const [componentState] = usePatientChartModalWithVitals(
        patientId, dateFormat, timeFormat, vitalRange, startDate, endDate, preloadedVitals, VitalSignType.OxygenSaturation, configData.VITALS.OXYGEN_SATURATION
    )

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
        <CModal size="xl" alignment="center" visible={visible} onClose={onClose}>
            <ModalHeader titleCode="progressnote.labels.vitalsigns"/>
            <CModalBody>
                <CRow>
                    <CCol md={8} style={{fontWeight: "bold", fontSize: "20px"}}>{`${t("progressnote.labels.saturation")} (${componentState.values.length})`}</CCol>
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
                    values={componentState.values} 
                    dates={componentState.date} 
                    times={componentState.time}                 
                    highCritical={componentState.highCritical}
                    lowCritical={componentState.lowCritical}
                    assessment={componentState.assessment}
                    label={t("progressnote.labels.saturation")} 
                    height="80%" 
                    color={componentState.color} 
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