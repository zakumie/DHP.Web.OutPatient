import { t } from 'i18next';
import { useSelector } from "react-redux";
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CRow, CTooltip } from '@coreui/react-pro';

import { TableTitle } from "../TableTitle";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";

import { MedicationsTables } from './MedicationTable';
import { RootState } from 'reducers'
import configData from 'config.json';
import { useState } from 'react';
import { User } from 'services/AdministrationService';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Medication } from './medication';

const userHasRcopiaAccountSelector = (state: RootState) => state.auth.hasRcopiaAccount;
const userSelector = (state: RootState) => state.auth.user;

type TMedicationTableHeaderProps = {
    medicationCount: number;
    prescriptionCount: number;
    curType: number;
    patientId: string;
    orgId: string;
    fetchData: () => Promise<void>,
    selectedTable: MedicationsTables;
    onChangeTable: (table: MedicationsTables) => void;
    setCurType: (curType: number) => void;
    healthGorillaId?: number | null;
    toggleOutSourceDataOpened: () => void;
    items: Medication[],
}

const MedicationTableHeader = ({
    medicationCount,
    prescriptionCount,
    curType,
    patientId,
    orgId,
    fetchData,
    selectedTable,
    onChangeTable,
    setCurType,
    healthGorillaId,
    toggleOutSourceDataOpened,
    items
}:TMedicationTableHeaderProps) => {
    const userHasRcopiaAccount = useSelector(userHasRcopiaAccountSelector);
    const globalContext = useGlobalContext();
    const user: User = useSelector(userSelector);
    const canFetchHIE = HasUserPermission(configData.PERMISSIONS.FETCH_HIE, globalContext?.Permissions) || HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
    const hasCreatePermission = HasUserPermission(configData.PERMISSIONS.CREATE_MEDICATION, globalContext?.Permissions)
    const [showModal, setShowModal] = useState<boolean>(false);

    const handleShowModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);

    return (
        <>
        <CRow className="table-header-row align-items-center">
            <CCol
                xs={selectedTable === MedicationsTables.Medications ? 5 : 12}
                md={selectedTable === MedicationsTables.Medications ? 5 : 12}
                xl={selectedTable === MedicationsTables.Medications ? 5 : 12}
            >
                <CRow>
                    <CCol xs={12} md={12} xl={12}>
                        <TableTitle
                            title={t('patient.chart.medications')}
                            count={medicationCount}
                            inactive={selectedTable !== MedicationsTables.Medications}
                            onClick={() => onChangeTable(MedicationsTables.Medications)}
                        />
                    </CCol>
                </CRow>
            </CCol>
            {selectedTable === MedicationsTables.Medications && (
                <CCol xs={7} md={7} xl={7} className="d-inline-flex flex-row-reverse align-items-center">
                    <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                        <CDropdownToggle
                            className="custom-dropdown-toggle ms-2"
                            aria-label="options"
                            variant="ghost"
                            caret={false}
                        >
                            <MoreVertIcon style={{ fontSize: "24px", color: "#6B7A99" }} />
                        </CDropdownToggle>
                        <CDropdownMenu className="p-2">
                            { hasCreatePermission &&
                                <CDropdownItem onClick={handleShowModal} className="custom-dropdown-item">
                                    {t('progressnote.labels.addmedication')}
                                </CDropdownItem>
                            }
                            <div className="dropdown-header px-2 pt-2 pb-1">{t("patientlist.filters.filterby")}</div>
                            <div className="filter-options">
                                <label className={`filter-option-label ${curType === 1 ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="problemFilter"
                                        className={`filter-radio ${curType === 1 ? 'checked' : ''}`}
                                        checked={curType === 1}
                                        onChange={() => setCurType(1)}
                                    />
                                    <span>{t("progressnote.labels.active")}</span>
                                </label>
                                <label className={`filter-option-label ${curType !== 1 ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="problemFilter"
                                        className={`filter-radio ${curType !== 1 ? 'checked' : ''}`}
                                        checked={curType !== 1}
                                        onChange={() => setCurType(2)}
                                    />
                                    <span>{t("progressnote.labels.inactive")}</span>
                                </label>
                            </div>
                        </CDropdownMenu>
                    </CDropdown>
                </CCol>
            )}
        </CRow>
        </>
    )
}

export default MedicationTableHeader;