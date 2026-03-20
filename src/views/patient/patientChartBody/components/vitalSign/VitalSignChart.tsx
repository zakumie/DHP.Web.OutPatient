import { useMemo, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Grid } from "@mui/material";

import { KeyValuePair } from '../../../../../services/AdministrationService';
import { BloodPressureChart } from "./BloodPressureChart";
import { HeartRateChart } from "./HeartRateChart";
import { SaturationChart } from "./Saturation";
import { RespirationChart } from "./RespirationChart";
import { TemperatureChart } from "./TemperatureChart";
import { GlucoseChart } from "./GlucoseChart";
import { PainLevelChart } from "./PainLevelChart";
import { WeightChart } from "./WeightChart";
import { RootState } from '../../../../../reducers';
import { User } from "../../../../../services/AdministrationService";
import configData from "../../../../../config.json";
import PatientVitalsService, { VitalRange, PatientVital, VitalSignType } from '../../../../../services/PatientVitalsService';
import { NotificationRangePatientSummary } from './NotificationRangePatientSummary';
import { TableTitle } from '../tables/TableTitle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { HasUserPermission } from 'helpers/GlobalHelper';
import { NotificationRangesModal } from './NotificationRangesModal';
import { CDropdown, CDropdownToggle, CDropdownMenu, CDropdownItem } from '@coreui/react-pro';
import { t } from 'i18next';

const userSelector = (state: RootState):User => state.auth.user;

export const VitalSignChart = ({patientId}: { patientId: string | undefined }) => {
    const [vitalRange, setVitalRange] = useState<VitalRange[]>([]);
    const [patientVitals, setPatientVitals] = useState<Record<VitalSignType, PatientVital[]>>();
    const user = useSelector(userSelector);
    const globalContext = useGlobalContext();
    const claims = user?.claims;
    const hasCreatePermission = HasUserPermission(configData.PERMISSIONS.CREATE_VITAL, globalContext?.Permissions)
    const [isCollapsed, setIsCollapsed] = useState(false);

    const [showModal, setShowModal] = useState<boolean>(false);
    const handleShowModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);
    const [notificationRangesVisible, setNotificationRangesVisible] = useState<boolean>(false);
    const handleShowNotificationRanges = () => setNotificationRangesVisible(true);
    const handleCloseNotificationRanges = () => setNotificationRangesVisible(false);

    const dateFormat = useMemo(() => claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT,[claims]);
    const timeFormat = useMemo(() => claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT,[claims]);

    const initFetch = async() => {
        const patientVitalService = new PatientVitalsService();
        const vital_range = await patientVitalService.GetPatientVitalRangesByPatientId(patientId!);            
        setVitalRange(vital_range);

        const patientVitals_data = await patientVitalService.GetPatientVitalsById(patientId!);
        const vitalSigns = {
            [VitalSignType.BloodPressure]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.BloodPressure),
            [VitalSignType.HeartRate]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.HeartRate),
            [VitalSignType.OxygenSaturation]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.OxygenSaturation),
            [VitalSignType.Respiration]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.Respiration),
            [VitalSignType.Temperature]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.Temperature),
            [VitalSignType.BloodSugar]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.BloodSugar),
            [VitalSignType.PainLevel]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.PainLevel),
            [VitalSignType.Weight]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.Weight),                  
            [VitalSignType.Height]: patientVitals_data.filter((p) => p.typeRefId === VitalSignType.Height),                  
        }
        if(Object.values(vitalSigns).every(arr => arr.length < 2)) setIsCollapsed(true)
        setPatientVitals(vitalSigns);
    }

    useEffect(() => {
        if (patientId) {
            initFetch();
        }
    },[patientId])

    const attrs = {
        dateFormat,
        timeFormat,
        vitalRange        
    }

    const fetchData = async () => {
        if (patientId) {
            await initFetch();
        }
    }

    return (
        <>
        <Grid container columns={8} className="vitalchart-container" >
            <Grid item xl={8} md={8} xs={8} className="d-flex align-items-center justify-content-between" style={{ paddingLeft: "10px"}}>   
                <div className="d-flex">
                    <TableTitle title="Vital Signs"/>
                    <NotificationRangePatientSummary vitalRanges={vitalRange}/>
                </div>
                <span>
                    <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                        <CDropdownToggle
                            className="custom-dropdown-toggle"
                            aria-label="options"
                            variant="ghost"
                            caret={false}
                            data-test-id="patient-chart-vital-signs-options"
                        >
                            <MoreVertIcon style={{ fontSize: "24px", color: "#6B7A99" }} />
                        </CDropdownToggle>
                        <CDropdownMenu className="p-2" data-test-id="patient-chart-vital-signs-menu">
                            { hasCreatePermission && 
                                <CDropdownItem onClick={handleShowModal} className="custom-dropdown-item" data-test-id="add-vital-option">
                                    {t("progressnote.labels.addvital")}
                                </CDropdownItem>
                            }
                            <CDropdownItem onClick={handleShowNotificationRanges} className="custom-dropdown-item" data-test-id="notification-ranges-option">
                                {t('patient.notificationranges.title')}
                            </CDropdownItem>
                            <CDropdownItem onClick={() => setIsCollapsed(!isCollapsed)} className="custom-dropdown-item" data-test-id="change-vitals-view-option">
                                {isCollapsed ? t('progressnote.labels.maximizevitals') : t('progressnote.labels.minimizevitals')}
                            </CDropdownItem>
                        </CDropdownMenu>
                    </CDropdown>
                </span>
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.BloodPressure] && <BloodPressureChart patientId={patientId} {...attrs} patientVital={patientVitals?.[VitalSignType.BloodPressure]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.BloodPressure]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.HeartRate] && <HeartRateChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.HeartRate]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.HeartRate]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.OxygenSaturation] && <SaturationChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.OxygenSaturation]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.OxygenSaturation]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.Respiration] &&<RespirationChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.Respiration]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.Respiration]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.Temperature] &&<TemperatureChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.Temperature]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.Temperature]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.BloodSugar] &&<GlucoseChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.BloodSugar]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.BloodSugar]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.PainLevel] &&<PainLevelChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.PainLevel]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.PainLevel]?.length}/>}
            </Grid>
            <Grid item xl={1} md={2} xs={4} className={`${isCollapsed ? "vitalchart-item-collapsed" : "vitalchart-item"}`}>
                {patientVitals?.[VitalSignType.Weight] &&<WeightChart patientId={patientId} {...attrs}  patientVital={patientVitals?.[VitalSignType.Weight]} isCollapsed={isCollapsed} key={patientVitals?.[VitalSignType.Weight]?.length}/>}
            </Grid>
        </Grid><NotificationRangesModal visible={notificationRangesVisible} onClose={handleCloseNotificationRanges} setVitalRanges={setVitalRange} {...{ patientId, vitalRange, dateFormat, timeFormat }}/>
        </>
    )    
}