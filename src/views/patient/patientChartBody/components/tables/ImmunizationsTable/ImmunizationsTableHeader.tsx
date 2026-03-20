import { CRow, CCol, CDropdown, CDropdownToggle } from "@coreui/react-pro";
import { TableTitle } from "../TableTitle";
import HealthGorillaDataButton from "components/healthGorilla/buttons/HealthGorillaDataButton";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import configData from 'config.json';
import { t } from "i18next";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Immunization } from "./immunization";

type TImmunizationsTableHeaderProps = {
    count: number | string;
    healthGorillaId?: number | null;
    toggleOutSourceDataOpened: () => void;
    patientId: string;
    orgId: string;
    fetchData: () => Promise<void>,
    items: Immunization[],
}

const ImmunizationsTableHeader = ({
    count,
    healthGorillaId,
    toggleOutSourceDataOpened,
    patientId,
    orgId,
    fetchData,
    items
}:TImmunizationsTableHeaderProps) => {
    const globalContext = useGlobalContext();
    const canFetchHIE = HasUserPermission(configData.PERMISSIONS.FETCH_HIE, globalContext?.Permissions) || HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
    const hasCreatePermission = HasUserPermission(configData.PERMISSIONS.CREATE_IMMUNIZATION, globalContext?.Permissions)


    return (
        <>
        <CRow className="table-header-row align-items-center">
            <CCol xl={8} md={8} xs={8} style={{ display: 'flex' }}>
                <TableTitle
                    className="me-2"
                    title={t('patient.chart.immunizations')}
                    count={count}
                />
            </CCol>
            <CCol xl={4} md={4} xs={4} className="d-inline-flex flex-row-reverse">
                { hasCreatePermission &&
                    <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                        <CDropdownToggle
                            className="custom-dropdown-toggle"
                            aria-label="options"
                            variant="ghost"
                            caret={false}
                        >
                            <MoreVertIcon style={{ fontSize: "24px", color: "#6B7A99" }} />
                        </CDropdownToggle>
                    </CDropdown>
                }
                {(canFetchHIE && healthGorillaId) && (
                    <HealthGorillaDataButton onClick={toggleOutSourceDataOpened}/>
                )}
            </CCol>
        </CRow>
        </>
    )
}

export default ImmunizationsTableHeader
