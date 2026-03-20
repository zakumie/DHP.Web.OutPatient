import { useState } from 'react';
import { CModal, CModalBody, CModalFooter, CRow, CCol, CButton, CButtonGroup } from '@coreui/react-pro';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import {t} from "i18next";
import moment from 'moment';

import { ChartModalProps } from "./VitalSignChart.type";
import { VitalSignType } from '../../../../../services/PatientVitalsService';
import { BaseChart } from './BaseChart';
import { usePatientChartModal } from './patientChartHelper';
import { ModalHeader } from 'components/modals/ModalHeader';

export const PainLevelChartModal = ({patientId, dateFormat, timeFormat, visible, onClose, preloadedVitals}: ChartModalProps) => {
    
    const [endDate, setEndDate] = useState(moment(Date.now()).toDate());
    const [startDate, setStartDate] = useState(moment(Date.now()).subtract(30, 'days').toDate());
    const [componentState] = usePatientChartModal(patientId, dateFormat, timeFormat, startDate, endDate, preloadedVitals, VitalSignType.PainLevel)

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
                    <CCol md={8} style={{fontWeight: "bold", fontSize: "20px"}}>{`${t("progressnote.labels.painlevel")} (${componentState.values.length})`}</CCol>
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
                    label={t("progressnote.labels.painlevel")}
                    height="80%" 
                    color={Array(componentState.values.length).fill("#000000")}
                    textSize={10}
                    maxValue={10}
                    minValue={0}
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