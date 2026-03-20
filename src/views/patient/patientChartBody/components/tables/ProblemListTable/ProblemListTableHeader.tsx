import { TableTitle } from "../TableTitle";
import HealthGorillaDataButton from "components/healthGorilla/buttons/HealthGorillaDataButton";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import configData from 'config.json';
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CRow } from "@coreui/react-pro";
import { t } from "i18next";
import { useEffect, useState } from "react";
import { PatientProblem } from "services/PatientProblemService";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useCheckUserPermission } from "hooks/useCheckUserPermission"
import DataLookupProblemList from "modules/dataLookup/DataLookupProblemList";

type TProblemListTableHeaderProps = {
    count: number;
    resolved: boolean;
    healthGorillaId?: number | null;
    setResolved: (value:boolean) => void;
    toggleOutSourceDataOpened: () => void;
    patientId: string;
    orgId: string;
    fetchData: () => Promise<void>,
    items: PatientProblem[],
    dataLookupEnabledByOrg?: boolean | null
}

const ProblemListTableHeader = ({
    count,
    resolved,
    healthGorillaId,
    setResolved,
    toggleOutSourceDataOpened,
    patientId,
    orgId,
    fetchData,
    items,
    dataLookupEnabledByOrg
}:TProblemListTableHeaderProps) => {
    const globalContext = useGlobalContext();
    const canFetchHIE = HasUserPermission(configData.PERMISSIONS.FETCH_HIE, globalContext?.Permissions) || HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
    const canEdit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENTPROBLEMLIST, globalContext?.Permissions)
    const hasDataLookupPermission = useCheckUserPermission("AI_DATA_LOOKUP");

    const [activeProblems, setActiveProblems] = useState<PatientProblem[]>([]);
    const [showModal, setShowModal] = useState<boolean>(false);
    const handleShowModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);

    useEffect(() => {
        const active = items.filter((problem: PatientProblem) => !problem.resolved)
                    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
        setActiveProblems(active);
    }, [items]);

    return (
        <>
        <CRow className="table-header-row align-items-center">
            <CCol xs={10} md={10} xl={10}>
                <TableTitle title={t('patient.chart.problemlist')} count={count} />
            </CCol>
            <CCol xs={2} md={2} xl={2} className="d-inline-flex flex-row-reverse">
                <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                    <CDropdownToggle
                        className="custom-dropdown-toggle"
                        aria-label="options"
                        data-test-id="problem-list-table-toggle"
                        variant="ghost"
                        caret={false}
                    >
                        <MoreVertIcon style={{ fontSize: "24px", color: "#6B7A99" }} />
                    </CDropdownToggle>

                    <CDropdownMenu className="p-2" data-test-id="problem-list-table-dropdown-menu">
                        {canEdit && (
                            <CDropdownItem data-test-id="problem-list-table-add-problem-option" onClick={handleShowModal} className="custom-dropdown-item">
                                {t('progressnote.labels.addproblem')}
                            </CDropdownItem>
                        )}
                        <div className="dropdown-header px-2 pt-2 pb-1">{t("patientlist.filters.filterby")}</div>
                        <div className="filter-options">
                            <label data-test-id="problem-list-table-active-filter-button" className={`filter-option-label ${!resolved ? 'active' : ''}`}>
                                <input
                                    type="radio"
                                    name="problemFilter"
                                    className={`filter-radio ${!resolved ? 'checked' : ''}`}
                                    checked={!resolved}
                                    onChange={() => setResolved(false)}
                                />
                                <span>{t("progressnote.labels.active")}</span>
                            </label>
                            <label data-test-id="problem-list-table-resolved-filter-button" className={`filter-option-label ${resolved ? 'active' : ''}`}>
                                <input
                                    type="radio"
                                    name="problemFilter"
                                    className={`filter-radio ${resolved ? 'checked' : ''}`}
                                    checked={resolved}
                                    onChange={() => setResolved(true)}
                                />
                                <span>{t("progressnote.labels.historical")}</span>
                            </label>
                        </div>
                    </CDropdownMenu>
                </CDropdown>
               
                {dataLookupEnabledByOrg && hasDataLookupPermission && Boolean(orgId && patientId) ? (
                    <div className="me-1" style={{ display: 'flex', justifyContent: 'flex-end', flex: '1 1 auto' }}>
                        <DataLookupProblemList patientId={patientId} orgId={orgId!} resetPatientPageData={fetchData} />
                    </div>
                ) : null}
            </CCol>
        </CRow>
        </>
    )
}

export default ProblemListTableHeader;