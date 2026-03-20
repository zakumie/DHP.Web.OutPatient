import { CRow, CCol } from "@coreui/react-pro";
import { TableTitle } from "../TableTitle";
import HealthGorillaDataButton from "components/healthGorilla/buttons/HealthGorillaDataButton";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import configData from 'config.json';
import { t } from "i18next";

type TRadiologyTableHeaderProps = {
    count: number | string;
    healthGorillaId?: number | null;
    toggleOutSourceDataOpened: () => void;
}

const RadiologyTableHeader = ({
    count,
    healthGorillaId,
    toggleOutSourceDataOpened
}:TRadiologyTableHeaderProps) => {
    const globalContext = useGlobalContext();
    const canFetchHIE = HasUserPermission(configData.PERMISSIONS.FETCH_HIE, globalContext?.Permissions) || HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
    return (
        <CRow className="table-header-row align-items-center">
            <CCol>
                <TableTitle className="me-2" title={t('patient.chart.radiology')} count={count} />
            </CCol>
            {(canFetchHIE && healthGorillaId) && (
                <CCol className="d-inline-flex flex-row-reverse">
                    <HealthGorillaDataButton onClick={toggleOutSourceDataOpened}/>
                </CCol>
            )}
        </CRow>
    )
}

export default RadiologyTableHeader;