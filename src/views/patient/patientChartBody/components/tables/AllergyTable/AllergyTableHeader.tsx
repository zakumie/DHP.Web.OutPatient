import { CRow, CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle } from "@coreui/react-pro";
import { TableTitle } from "../TableTitle";
import HealthGorillaDataButton from "components/healthGorilla/buttons/HealthGorillaDataButton";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import configData from 'config.json';
import { t } from "i18next";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useState } from "react";
import { Allergy } from "./allergies";

type TAllergyTableHeaderProps = {
    count: number | string;
    healthGorillaId?: number | null;
    toggleOutSourceDataOpened: () => void;
    patientId: string;
    orgId?: string;
    fetchData: () => Promise<void>,
    items: Allergy[],
}

const AllergyTableHeader = ({
    count,
    healthGorillaId,
    toggleOutSourceDataOpened,
    patientId,
    orgId,
    fetchData,
    items
}:TAllergyTableHeaderProps) => {
    const globalContext = useGlobalContext();
    const canFetchHIE = HasUserPermission(configData.PERMISSIONS.FETCH_HIE, globalContext?.Permissions) || HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
    const hasCreatePermission = HasUserPermission(configData.PERMISSIONS.CREATE_ALLERGY, globalContext?.Permissions)
    const [showModal, setShowModal] = useState<boolean>(false);
    const handleShowModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);

    return (
        <>
        <CRow className="table-header-row align-items-center">
            <CCol>
                <TableTitle
                    className="me-2"
                    title={t('patient.chart.allergies')}
                    count={count}
                />
                
            </CCol>
            <CCol className="d-inline-flex flex-row-reverse">
                {hasCreatePermission && 
                    <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                        <CDropdownToggle
                            className="custom-dropdown-toggle"
                            aria-label="options"
                            variant="ghost"
                            caret={false}
                        >
                            <MoreVertIcon style={{ fontSize: "24px", color: "#6B7A99" }} />
                        </CDropdownToggle>
                        <CDropdownMenu className="p-2">
                            <CDropdownItem onClick={handleShowModal} className="custom-dropdown-item">
                                {t('progressnote.labels.allergy')}
                            </CDropdownItem>
                        </CDropdownMenu>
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

export default AllergyTableHeader
