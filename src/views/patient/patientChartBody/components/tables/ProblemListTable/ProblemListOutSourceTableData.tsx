import { useState, useEffect, useMemo } from 'react';
import moment from "moment";
import { useTranslation } from 'react-i18next';
import { CCardBody, CFormCheck } from "@coreui/react-pro";
import { Grid } from "@mui/material";

import PatientProblemService, { PatientProblem, PatientProblemRequest } from "services/PatientProblemService";

import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { useGlobalContext } from "hooks/useCustomContexts";
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { HasUserPermission } from 'helpers/GlobalHelper';
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import DataSourceItemIndicator from 'components/items/DataSourceItemIndicator';
import InformationExchangeTableHeader, { TExchangeButtonDirection } from '../InformationExchangeTable/InformationExchangeTableHeader';

import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import configData from 'config.json';
import InformationExchangeNoData from '../InformationExchangeTable/InformationExchangeNoData';

type PatientProblemWithDuplicationFlag = PatientProblem & {
    duplication: boolean;
}

const ProblemListOutSourceTableData = ({
    items,
    itemsIE,
    title,
    fetchData,
    buttonDirection,
}:{
    items:PatientProblem[],
    itemsIE:PatientProblem[],
    title: string,
    fetchData: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection,
}) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const onSaveSectionsSuccess = useSuccessAlert(t('healthgorilla.messages.copytochartrightsuccess'));
    const onSaveSectionsFail = useErrorAlert(t('healthgorilla.messages.copytochartrightfail'));
    const {sort, onSort} = useSortingByColumn({key: 'onsetDate', order: 'desc'});

    const [checkedAll, setCheckedAll] = useState<boolean>(false);
    const [checkedIds, setCheckedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const canUpdatePatientProblemList = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENTPROBLEMLIST, globalInfo?.Permissions);

    // the logic to mark all next problems in array as duplication if:
    // - the same icD10 code occurred before
    // - AND the same resolved status occurred before
    // - AND the same onsetDate occurred before
    const problemsHIE:PatientProblemWithDuplicationFlag[] = useMemo(() => {
        return itemsIE.map((problem:PatientProblem, index:number, array:PatientProblem[]) => {
            const isDuplicate = array.slice(0, index).some((item:PatientProblem) => 
                item.icD10 === problem.icD10 &&
                item.resolved === problem.resolved &&
                (
                    (item.onsetDate === undefined && problem.onsetDate === undefined) ||
                    (item.onsetDate !== undefined && problem.onsetDate !== undefined && item.onsetDate === problem.onsetDate)
                )
            );
            return { ...problem, duplication: isDuplicate };
        });
    },[itemsIE]);

    const handleExchange = async ():Promise<void> => {
        // start loading
        setIsLoading(true);

        const patientProblemService = new PatientProblemService();
        let problemsPayload:PatientProblemRequest[] = [];
        for(const id of checkedIds) {
            const problem: PatientProblemWithDuplicationFlag | undefined = problemsHIE.find((item:PatientProblemWithDuplicationFlag) => item.id === id);
            if(problem) {
                const payload:PatientProblemRequest = {
                    id: problem.id,
                    patientId: problem.patientId,
                    dataSource: DATASOURCE_AARISTA_HEALTH_GORILLA,
                    dataSourceId: problem.dataSourceId,
                    dataSourceOrgId: problem.dataSourceOrgId,
                    icd10: problem.icD10,
                    icd10Description: problem.icD10Description,
                    rankDescription: problem.rankDescription,
                    rank: problem.rank,
                    clinicalStatus: problem.clinicalStatus,
                    principalDiagnosis: problem.principalDiagnosis,
                    therapy: problem.therapy,
                    classificationDescription: problem.classificationDescription,
                    onsetDate: problem.onsetDate as Date,
                    resolvedDate: problem.resolvedDate,
                    recordedBy: problem.recordedBy,
                    recordedDate: problem.recordedDate,
                    revisedBy: problem.revisedBy,
                    revisedDate: problem.revisedDate,
                    comments: problem.comments,
                    hgResourceId: problem.hgResourceId
                };
                problemsPayload.push(payload)
            }
        }
        // remove duplicated items from problemsPayload that have the same icD10 code
        problemsPayload = problemsPayload.filter((item, index, array) => !array.slice(0, index).some((item2) => item.icd10 === item2.icd10));
        const response = await patientProblemService.PutPatientProblems(problemsPayload);
        if (response.succeeded) {
            onSaveSectionsSuccess()
        } else {
            onSaveSectionsFail();
        }
        // re-fetch Problems
        await fetchData();
        // reset table
        setCheckedAll(false);
        setCheckedIds([]);
        // stop loading
        setIsLoading(false);
    }

    const toggleCheckedAll = () => {
        if(checkedAll) {
            setCheckedIds([]);
        } else {
            const selectableItems = problemsHIE.filter((item:PatientProblemWithDuplicationFlag) => (
                !items.some((problem:PatientProblem) => problem.icD10 === item.icD10) && item.dataSource === DATASOURCE_HEALTH_GORILLA && !item.duplication
            ));
            setCheckedIds(selectableItems.map((item:PatientProblemWithDuplicationFlag) => item.id))
        }
        setCheckedAll(checkedAll => !checkedAll);
    }

    const setCheckedItem = (id: string) => {
        let newCheckedIds = [];
        if(checkedIds.includes(id)) {
            newCheckedIds = checkedIds.filter((checkedId:string) => checkedId !== id);
        } else {
            newCheckedIds = [...checkedIds, id];
        }
        setCheckedIds(newCheckedIds)
    }

    useEffect(() => {
        const selectableItems = problemsHIE.filter((item:PatientProblemWithDuplicationFlag) => (
            !items.some((problem:PatientProblem) => problem.icD10 === item.icD10) && item.dataSource === DATASOURCE_HEALTH_GORILLA && !item.duplication
        ));
        setCheckedAll(Boolean(selectableItems.length && (checkedIds.length === selectableItems.length)));
    },[items, problemsHIE, checkedIds])

    const sortedProblemsHIE = useMemo(() => {
        switch (sort.key) {
            case 'icD10Description':
                return sortByString<PatientProblemWithDuplicationFlag>(problemsHIE, 'icD10Description', sort.order)
            case 'onsetDate':
            default:
                return sortByDate<PatientProblemWithDuplicationFlag>(problemsHIE, 'onsetDate', sort.order);
        }
    },[problemsHIE, sort])

    return (
        <>
            <InformationExchangeTableHeader
                title={title}
                count={problemsHIE.length}
                isLoading={isLoading}
                disabled={!checkedIds.length}
                onExchange={handleExchange}
                buttonDirection={buttonDirection}
            />
            <CCardBody className='pt-0 ps-2 pe-2 pb-2'>
                <Grid container columns={16} className="nopadding-list-group progress-notes-list-group">
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-10 chart-table-header"
                        xs={1}
                        md={1}
                        xl={1}
                    >
                        {Boolean(canUpdatePatientProblemList && problemsHIE.length) && <CFormCheck checked={checkedAll} onChange={toggleCheckedAll} />}
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-10 chart-table-header"
                        xs={3}
                        md={3}
                        xl={3}
                    >
                        ICD
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-10 chart-table-header"
                        xs={8}
                        md={8}
                        xl={8}
                        onClick={() => onSort('icD10Description')}
                    >
                        Problem
                        <SortingIndicator displayKey='icD10Description' sort={sort}/>
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 chart-table-header"
                        xs={2}
                        md={2}
                        xl={2}
                    >
                        Status
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 chart-table-header"
                        xs={2}
                        md={2}
                        xl={2}
                        onClick={() => onSort('onsetDate', 'desc')}
                    >
                        Onset
                        <SortingIndicator displayKey='onsetDate' sort={sort}/>
                    </Grid>
                </Grid>
                {problemsHIE.length ? (
                    <div className='chart-hie-table-scroll-wrapper'>
                        {sortedProblemsHIE.map((item, i) => (
                            <Grid container columns={16} key={`item-1-${item.onsetDate?.toString()}-${i}`}>
                                <Grid
                                    item
                                    className={`pad-left-10 pt-1 pb-1 chart-table-body center-item ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={1}
                                    md={1}
                                    xl={1}
                                >
                                    {Boolean(canUpdatePatientProblemList
                                        && item.dataSource === DATASOURCE_HEALTH_GORILLA
                                        && !items.some((problem:PatientProblem) => problem.icD10 === item.icD10))
                                        && !item.duplication
                                        ? <CFormCheck
                                                checked={checkedIds.includes(item.id)}
                                                onChange={() => setCheckedItem(item.id)}
                                            />
                                        : item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA
                                            ? null
                                            : <CFormCheck disabled/>
                                    }
                                </Grid>
                                <Grid
                                    item
                                    className={`italic pt-1 pb-1 chart-table-body center-item ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={3}
                                    md={3}
                                    xl={3}    
                                >
                                    <div className="problem-mark">{item.icD10}</div>
                                </Grid>
                                <Grid
                                    item
                                    className={`italic pt-1 pb-1 pad-left-10 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={8}
                                    md={8}
                                    xl={8}
                                >
                                    <DataSourceItemIndicator dataSource={item.dataSource} />
                                    {item.icD10Description}
                                </Grid>
                                <Grid
                                    item
                                    className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={2}
                                    md={2}
                                    xl={2}
                                >
                                    {item.resolved ? "Resolved" : "Active"}
                                </Grid>
                                <Grid
                                    item
                                    className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={2}
                                    md={2}
                                    xl={2}
                                >
                                    {item.onsetDate ? moment.utc(item.onsetDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                                </Grid>
                            </Grid>
                        ))}
                    </div>
                ) : (
                    <InformationExchangeNoData/>
                )}
            </CCardBody>
        </>
        
    )
}

export default ProblemListOutSourceTableData;