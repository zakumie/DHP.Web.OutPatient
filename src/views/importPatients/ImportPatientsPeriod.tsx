import { useEffect, useState } from 'react'
import { CCard, CCardBody, CCol } from "@coreui/react-pro";
import { t } from "i18next";
import { ImportPatientsPeriodModel } from "../../services/ImportPatientsService";
import moment from "moment";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { KeyValuePair } from "services/AdministrationService";
import configData from '../../config.json'

interface ImportPatientsPeriodProps {
    importPatientsPeriods: ImportPatientsPeriodModel[],
    handleClickPeriod: (periodId: string) => void;
    periodDivRef: (el:HTMLDivElement | null) => void
}


const ImportPatientsPeriod = ({ importPatientsPeriods, handleClickPeriod, periodDivRef }: ImportPatientsPeriodProps) => {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const handleClick = (index: number, importPatientsPeriod: ImportPatientsPeriodModel) => {
        setSelectedIndex(index);
        handleClickPeriod(importPatientsPeriod.id);
    };

    useEffect(() => {
        setSelectedIndex(null);
    }, [importPatientsPeriods]);
    
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;

    const noPeriodMsg = t('importPatients.labels.noperiod');
    return (
        <CCard style={{ height: '75vh' }}>
            <CCardBody>
                <div style={{ textAlign: "left", fontWeight: "bold", width: "80%", fontSize: "15px", paddingBottom: "13px" }}>{t('importPatients.labels.importpatientperiod')}</div>
                <div ref={periodDivRef} style={{ height: '68vh', overflowY: 'auto', overflowX: 'hidden' }}>
                    {
                        importPatientsPeriods && importPatientsPeriods.length > 0 ?
                            importPatientsPeriods.map((period: ImportPatientsPeriodModel, index: number) => {
                                const label = moment.utc(period.period).local().format(dateFormat + ' ' + timeFormat);
                                return (
                                    <div id={period.id} className={'row mb-2 import-patient-period ' + (selectedIndex === index ? 'selected' : '')} key={period.id}>
                                        <CCol onClick={() => handleClick(index, period)}>
                                        <span className={`date-span${period.isClicked ? "-current" : ""}`}>
                                            {label}
                                        </span>
                                        </CCol>
                                    </div>
                                )
                        }) 
                        :
                        noPeriodMsg
                    }
                </div>
            </CCardBody>
        </CCard>
    );
}

export default ImportPatientsPeriod;