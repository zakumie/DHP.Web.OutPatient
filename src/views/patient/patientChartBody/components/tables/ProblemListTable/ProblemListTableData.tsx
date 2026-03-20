import { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import moment from "moment";

import PatientProblemService, { PatientProblem, PatientProblemRequest } from "services/PatientProblemService";

import { useCurrentUser } from "modules/current-user";
import { useSortingByColumn } from 'modules/table-sorting/useSortingByColumn';
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_AARISTA_HEALTH_GORILLA, dataSourceValue, DATASOURCE_ALTEA } from "constants/globalConstants";
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CListGroup, CRow, CTooltip } from '@coreui/react-pro';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useService } from 'contexts/ServicesContext';
import { HasUserPermission } from 'helpers/GlobalHelper';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import configData from '../../../../../../config.json';
import { useGlobalContext } from 'hooks/useCustomContexts';
import DrFirstService, { UploadProblemsRequest, TGetRcopiaIntegrationPatientsRequest, TGetRcopiaIntegrationPatientsResponse } from 'services/DrFirstService';
import { DeleteModal } from 'components/modals/DeleteModal';
import { Severity } from 'components/notifications/GeneralSnackBar';

const ProblemListTableData = ({
    items,
    resolved,
    fetchData,
    orgId,
    patientId
}:{items:PatientProblem[], resolved:boolean, fetchData: () => Promise<void>, orgId: string, patientId: string}) => {
    const { t } = useTranslation();
    const scrollElementRef = useRef<HTMLDivElement>(null);
    const globalContext = useGlobalContext();
    const {sort, onSort} = useSortingByColumn({key: 'onsetDate', order: 'desc'});
    const userOrgId = useCurrentUser().orgid;

    const [deleteProblem, setDeleteProblem] = useState<string>("");
    const [editProblem, setEditProblem] = useState<PatientProblem | undefined>(undefined);
    const canEdit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENTPROBLEMLIST, globalContext?.Permissions)
    const patientProblemService = useService(PatientProblemService);
    const activateTooltip = "Problem with this ICD-10 code is already active."

    useEffect(() => {
        if(scrollElementRef.current) {
            const scrollElement = scrollElementRef.current;
            scrollElement.scrollTo(0, 0)
        }
    }, [resolved, scrollElementRef]);

    const updateRcopiaProblems = async (problemId:string, action: "Deleted" | "Resolved") => {
        try {
            const drFirstService = new DrFirstService();
            const rcopiaIntegrationPatientDetailsRequest:TGetRcopiaIntegrationPatientsRequest = {
                personId: patientId as string,
                providerOrgId: userOrgId as string
            }
            const rcopiaIntegrationPatientDetails: TGetRcopiaIntegrationPatientsResponse[] = await drFirstService.getRcopiaIntegrationPatientDetails(rcopiaIntegrationPatientDetailsRequest);
            const rcopiaIntegrationPatientResponse = rcopiaIntegrationPatientDetails[0];
            const patientRcopiaId:string| null = rcopiaIntegrationPatientResponse?.rcopiaId ? rcopiaIntegrationPatientResponse.rcopiaId.toString() : null;
            if(patientRcopiaId) {
                const sendProblemsRequest: UploadProblemsRequest = {
                    orgId: orgId as string,
                    problemId: [problemId] as string[],
                    patientId: patientId as string,
                    command: "send_problem" as string,
                    status: `<${action}/>`
                }
                await drFirstService.UploadData(sendProblemsRequest);
            }
        } catch (error) {
            console.error(error)
        }
    }

    const onSaveSuccess = useCallback(() => {
        globalContext?.setSeverityType(Severity.Success);
        globalContext?.setNotificationMessage(t('progressnote.texts.problemsavesuccess'));
    }, [globalContext])
    
    const resolveRow = async (problemId: string) => {  
        if (!canEdit) return;
        const problem = items.find(p => p.id === problemId);
        if(problem) {
            const result = await patientProblemService.PatchPatientProblem(problemId);
            if(result.succeeded){
                fetchData()
                onSaveSuccess()
            } 
        }                       
        return;
    }

    const activateRow = async (problemId: string) => {  
        if (!canEdit) return;
        const problem = items.find(p => p.id === problemId);
        if(problem) {
            const { dataSource, patientId, icD10, icD10Description, onsetDate, invalidPrimary, hccScore} = problem;
            const problemRequest : PatientProblemRequest = {
                dataSource: dataSource,
                dataSourceOrgId: orgId,
                patientId: patientId,
                icd10: icD10,
                onsetDate: onsetDate ? new Date(onsetDate) : new Date(),
                icd10Description: icD10Description,
                invalidPrimary: invalidPrimary,
            }
            const result = await patientProblemService.PostPatientProblem(problemRequest);
            const deleteResult = await deleteRow(problemId)
            if (result && result.succeeded && (deleteResult && deleteResult.succeeded)) {
                fetchData()
                onSaveSuccess()
            }
        }            
        return;
    }

    const deleteRow = async (id: string) => {
        await updateRcopiaProblems(id, "Deleted");
        const service = new PatientProblemService();
        const result = await service.DeletePatientProblem(id);
        return {succeeded: result, errors: []}
    }

    const editOnsetRow = async (newDate: Date) => {
        if (!canEdit) return;
        if(editProblem) {
            const problemId = editProblem.id
            const result = await patientProblemService.UpdateOnsetDate(problemId, newDate);
            if (result && result.succeeded) {
                fetchData()
                onSaveSuccess()
            }
        }       
        return;
    }

    const sortedItems = useMemo(() => {
        switch (sort.key) {
            case 'icD10Description':
                return sortByString<PatientProblem>(items, 'icD10Description', sort.order)
            case 'onsetDate':
            default:
                return sortByDate<PatientProblem>(items, 'onsetDate', sort.order);
        }
    },[items, sort])

    return (
        <>
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow>
                <CCol
                    className="pt-2 pb-2 pad-left-20 chart-table-header"
                    xs={3}
                    md={3}
                    xl={3}
                >
                    ICD
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={6}
                    md={6}
                    xl={6}
                    onClick={() => onSort('icD10Description')}
                >
                    Problem
                    <SortingIndicator displayKey='icD10Description' sort={sort} />
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={2}
                    md={2}
                    xl={2}
                    onClick={() => onSort('onsetDate', 'desc')}
                >
                    Onset
                    <SortingIndicator displayKey='onsetDate' sort={sort} />
                </CCol>
                <CCol className="pt-2 pb-2 chart-table-header" xs={1} md={1} xl={1}></CCol>
            </CRow>
            {Boolean(items.length) && (
                <div ref={scrollElementRef} className='w-100'>
                    {sortedItems.filter((item) => item.resolved === resolved).map((item, i) => (
                        <CRow key={`item-${item.onsetDate?.toString()}-${i}`} className="table-data-row">
                            <CCol
                                className={`pt-1 pb-1 pad-left-10 chart-table-body`}
                                xs={3}
                                md={3}
                                xl={3}
                                style={{
                                    fontStyle: item.dataSource === dataSourceValue ? "normal" : "italic"
                                }}
                            >
                                {item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA ? (
                                    <OverflowToolTip
                                        title={`${t('healthgorilla.tooltips.informationexchange')}`}
                                        placement="top"
                                        arrow
                                    >
                                        <div className="problem-mark">{item.icD10}</div>
                                    </OverflowToolTip>
                                ) : (
                                    <div className="problem-mark">{item.icD10}</div>
                                )}
                            </CCol>
                            <CCol
                                className={`pt-1 pb-1 chart-table-body`}
                                xs={6}
                                md={6}
                                xl={6}
                                style={{
                                    fontStyle: item.dataSource === dataSourceValue ? "normal" : "italic"
                                }}
                            >
                                {item.icD10Description}
                            </CCol>
                            <CCol
                                className={`pt-1 pb-1 chart-table-body`}
                                xs={2}
                                md={2}
                                xl={2}
                                style={{
                                    fontStyle: item.dataSource === dataSourceValue ? "normal" : "italic"
                                }}
                            >
                                {item.onsetDate ? moment.utc(item.onsetDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                            </CCol>
                            <CCol className={`pt-1 pb-1 chart-table-body`} xs={1} md={1} xl={1} style={{fontStyle: 'normal'}}>
                                <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                                    <CDropdownToggle
                                        className="custom-dropdown-toggle"
                                        aria-label="options"
                                        variant="ghost"
                                        caret={false}
                                    >
                                        <MoreVertIcon style={{ fontSize: "14px",  color: "#000" }} />
                                    </CDropdownToggle>
                                    <CDropdownMenu>
                                        {item.status === 'Active' && (
                                            <CDropdownItem className="custom-dropdown-item" onClick={() => setEditProblem(item)}>
                                                {t('progressnote.labels.editonset')}
                                            </CDropdownItem>
                                        )}
                                        {item.status === 'Active' ? (
                                            <CDropdownItem className="custom-dropdown-item" onClick={() => resolveRow(item.id)}>
                                                {t('progressnote.labels.resolve')}
                                            </CDropdownItem>
                                        ) : (
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                            {(() => {
                                                const activeProblems = sortedItems.filter(el => !el.resolved);
                                                const activeProblemExists = activeProblems.some(active => active.icD10.trim() === item.icD10.trim());

                                                return (
                                                    <div style={{ display: 'flex', alignItems: 'center'}}>
                                                        <CDropdownItem className="custom-dropdown-item" style={activeProblemExists ? {width:'auto'} : {}} onClick={() => activateRow(item.id)} disabled={activeProblemExists}>
                                                            {t('progressnote.labels.reactivate')}
                                                        </CDropdownItem>
                                                        { activeProblemExists &&
                                                            <CTooltip content={activateTooltip} placement="right">
                                                                <ErrorOutlineIcon style={{ color: "#FF932D", width: "14px", height: "14px" }} className="ms-1"/> 
                                                            </CTooltip>
                                                        }
                                                    </div>
                                                );
                                            })()}
                                            </div>
                                        )}
                                        
                                    </CDropdownMenu>
                                </CDropdown>
                            </CCol>
                        </CRow>
                    ))}
                </div>
            )}
        </CListGroup>
        </>
    )
}

export default ProblemListTableData;