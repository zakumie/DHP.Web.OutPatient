import { CCol, CRow } from '@coreui/react-pro';
import FormControl from "../../../../components/form/FormControl";
import React from 'react';
import { t } from 'i18next';

const ElectronicConsent: React.FC = () => {
    return (
        <>
        <CRow>
            <CCol xs={4}>
                <h1>ELECTRONIC</h1>
                {/* Additional content for verbal consent management can be added here */}
            </CCol>
            <CCol xs={4}>
                <h1>View</h1>
                {/* Additional content for verbal consent management can be added here */}
            </CCol>
        </CRow>
        <CRow>
            <CCol xs={4}>
                <FormControl 
                    inputId="inputProvider"  
                    inputClassName="patient-detail-form-input"
                    maxLength={256} 
                    inputLabel={t('patient.detail.consents.providername')} 
                    onChangeEvent={event => {}} 
                    disabled={true}
                    defaultValue={''}
                />                                
            </CCol>
        </CRow>
        </>
    );
};

export default ElectronicConsent;