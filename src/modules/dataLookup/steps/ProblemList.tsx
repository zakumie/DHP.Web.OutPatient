import { useState, useEffect, useCallback, useMemo } from 'react';
import moment from "moment";
import { CButton } from "@coreui/react-pro"

import DataLookupService, { CommonDataLookupModel, DataLookupProblemListModel, TDataLookupBulkUpdateRequest } from 'services/DataLookupService';
import PatientProblemService, { PatientProblem, PatientProblemRequest } from "services/PatientProblemService";

import SectionTable, { TableColumn } from '../components/SectionTable';
import SectionHeader from '../components/SectionHeader';
import DataLookupFeedback from '../components/DataLookupFeedback';
import LoadingPlaceholder from '../components/LoadingPlaceholder';
import ProblemListDLImportActions from '../components/ProblemListDLImportActions';
import DataLookupWarning, { DLProblemListWarningActions } from '../modals/DataLookupWarning';

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByDateOrString, sortByString } from "modules/table-sorting/sorting";
import { useSuccessAlert, useErrorAlert } from "hooks/useAlert";
import { useService } from "contexts/ServicesContext";
import { toUTCMidnight } from 'helpers/GlobalHelper';

import { DATASOURCE_ALTEA, DATASOURCE_HEALTH_GORILLA } from "constants/globalConstants";
import { EDataLookupStepKey } from '../types/steps';

enum DLImportType {
    ACTIVE,
    HISTORICAL
}

type ProblemListDataLookupProps = {
    visible: boolean
    data: DataLookupProblemListModel,
    patientId: string,
    orgId: string,
    isFullScreen: boolean
    resetPatientPageData: () => void,
    setIsUnsaved: (value: boolean) => void,
    warningModalVisible: boolean,
    onCloseWarningModal: () => void,
    onProceedWarning: () => void,
    onImport?: (sectionKey: EDataLookupStepKey) => void,
    navigationDisabled: boolean,
    onNext: () => void,
    onFinish: () => void,
    isLastStep?: boolean
}

const getColumns = (isFullScreen:boolean):TableColumn<CommonDataLookupModel>[] => {
    return [
        {
            key: 'icD10Code',
            label: 'ICD',
            sortable: true,
            sortingMethod: sortByString,
            render: (value?: string | null | boolean) => <div className="problem-mark">{value}</div>,
            xs: isFullScreen ? 1 : 2,
        },
        {
            key: 'icD10Desc',
            label: 'Problem',
            xs: isFullScreen ? 8 : 7
        },
        {
            key: 'medicalDate',
            label: 'Onset',
            sortable: true,
            sortingMethod: sortByDateOrString,
            xs: 2
        }
    ];
}

const ProblemList = ({
    visible,
    data,
    patientId,
    orgId,
    isFullScreen,
    resetPatientPageData,
    setIsUnsaved,
    warningModalVisible,
    onCloseWarningModal,
    onProceedWarning,
    onImport,
    navigationDisabled,
    onNext,
    onFinish,
    isLastStep
}: ProblemListDataLookupProps) => {
    const onImportSuccess = useSuccessAlert('Problem List Imported Successfully');
    const onImportFail = useErrorAlert('Error importing Problem List');
    const { sort, onSort } = useSortingByColumn({key: 'medicalDate', order: 'desc' });
    const patientProblemService = useService(PatientProblemService);
    const dataLookupService = useService(DataLookupService);

    const [ selectedItems, setSelectedItems ] = useState<CommonDataLookupModel[]>([]);
    const [ existingProblems, setExistingProblems ] = useState<PatientProblem[]>([]);
    const [ isExistingLoading, setIsExistingLoading ] = useState(false);
    const [ isChronicImportLoading, setIsChronicImportLoading ] = useState(false);
    const [ isAcuteImportLoading, setIsAcuteImportLoading ] = useState(false);

    const { acute, chronic, enabledAcute, enabledChronic, exchangeId } = useMemo(() => {
        const chronic = data.chronic.map(item => ({
            ...item,
            disabled: existingProblems.some(problem => problem.icD10 === item.icD10Code)
        }));
        const acute = data.acute.map(item => ({
            ...item,
            disabled: existingProblems.some(problem => problem.icD10 === item.icD10Code)
        }));
        const enabledAcute = acute.filter(c => !c.disabled);
        const enabledChronic = chronic.filter(c => !c.disabled);

        let exchangeId = '';
        if(data.chronic.length > 0 || data.acute.length > 0) {
            exchangeId = data.chronic.length > 0 ? data.chronic[0].chatExchangeId : data.acute[0].chatExchangeId;
        }

        return { chronic, acute, enabledAcute, enabledChronic, exchangeId };
    }, [data, existingProblems]);

    const disabledSelectAll = (enabledAcute.length === 0 && enabledChronic.length === 0)
        || isExistingLoading || isChronicImportLoading || isAcuteImportLoading;
    const showLoadingPlaceholder = (isExistingLoading && !isChronicImportLoading && !isAcuteImportLoading) 

    const allChronicSelected = useMemo(() => {
        if (enabledChronic.length === 0) return false;

        const selectedCodes = new Set(selectedItems.map(i => i.icD10Code));
        return enabledChronic.every(item => selectedCodes.has(item.icD10Code));
    }, [selectedItems, enabledChronic]);

    const allAcuteSelected = useMemo(() => {
        if (enabledAcute.length === 0) return false;

        const selectedCodes = new Set(selectedItems.map(i => i.icD10Code));
        return enabledAcute.every(item => selectedCodes.has(item.icD10Code));
    }, [selectedItems, enabledAcute]);

    const allSelected = useMemo(() => {
        if(enabledAcute.length === 0) {
            return allChronicSelected;
        }
        if(enabledChronic.length === 0) {
            return allAcuteSelected;
        }
        return allChronicSelected && allAcuteSelected;
    }, [enabledChronic, enabledAcute, allChronicSelected, allAcuteSelected]);

    const fetchData = useCallback(async ():Promise<void> => {
        if (patientId) {
            setIsExistingLoading(true);
            const data:PatientProblem[] = await patientProblemService.GetPatientProblemsById(patientId, false);
            if(data) {
                const items = data.filter((problem:PatientProblem) =>  problem.dataSource !== DATASOURCE_HEALTH_GORILLA);
                setExistingProblems(items);
            }
            setIsExistingLoading(false);
        }
    },[patientId, patientProblemService]);

    // init existing problems
    useEffect(() => {
        if(visible) fetchData();
    },[visible, fetchData]);

    // preselect all enabled items
    useEffect(() => {
        if(!visible) return;

        setSelectedItems([...enabledAcute, ...enabledChronic]);
    }, [enabledAcute, enabledChronic, visible]);

    // trigger unsaved
    useEffect(() => {
        if(visible) setIsUnsaved(selectedItems.length > 0);
    }, [setIsUnsaved, selectedItems.length, visible]);

    const handleImport = useCallback(async(
        selectedItems:CommonDataLookupModel[],
        onSuccess: () => void,
        onFail: () => void,
        importType: DLImportType
    ):Promise<void> => {
        let problemsPayload:PatientProblemRequest[] = [];

        // add patient problems
        for(const item of selectedItems) {
            const onsetDate = item.medicalDate && moment(item.medicalDate).isValid()
                ? toUTCMidnight(new Date(item.medicalDate))
                : toUTCMidnight(new Date());

            const payload:PatientProblemRequest = {
                patientId: patientId,
                dataSource: DATASOURCE_ALTEA,
                dataSourceOrgId: orgId,
                icd10: item.icD10Code!,
                icd10Description: item.icD10Desc!,
                onsetDate: onsetDate as Date
            };
            if(importType === DLImportType.HISTORICAL) {
                payload.resolvedDate = new Date() // store problems as resolved
            }
            problemsPayload.push(payload)
        }
        const response = await patientProblemService.PostPatientProblems(problemsPayload);

        let result;
        if(response.succeeded) {
            // update data lookup records with isImported = 1
            const request:TDataLookupBulkUpdateRequest = {
                dataLookupIds: selectedItems.map((item: CommonDataLookupModel):string => item.id),
                isImported: true
            }
            result = await dataLookupService.UpdateDataLookup(patientId, request);
        }

        if(response.succeeded && result && result.succeeded) {
            // toast message
            onSuccess();
            // re-fetch Problems
            await fetchData();
            // reset patient page data
            resetPatientPageData();
            // reset encounter page data
            if(onImport) onImport(EDataLookupStepKey.ProblemList);
            // reset selected items
            setSelectedItems([]);
        } else {
            onFail();
        }
    },[patientId, orgId, patientProblemService, dataLookupService, fetchData, resetPatientPageData, onImport]);

    const onSelectAllToggle = () => {
        if(disabledSelectAll) return;

        if(allSelected) {
            setSelectedItems([]);
        } else {
            setSelectedItems([
                ...enabledAcute,
                ...enabledChronic
            ]);
        }
    };

    const onSelectAllChronicToggle = () => {
        if(allChronicSelected) {
            setSelectedItems(selectedItems.filter(item => !chronic.some(c => c.icD10Code === item.icD10Code)));
        } else {
            setSelectedItems([
                ...selectedItems,
                ...enabledChronic
            ]);
        }
    };

    const onSelectAllAcuteToggle = () => {
        if(allAcuteSelected) {
            setSelectedItems(selectedItems.filter(item => !acute.some(c => c.icD10Code === item.icD10Code)));
        } else {
            setSelectedItems([
                ...selectedItems,
                ...enabledAcute
            ]);
        }
    };

    const onSelectToggle = (item: CommonDataLookupModel) => {
        if(selectedItems.some(s => s.icD10Code === item.icD10Code)) {
            setSelectedItems(selectedItems.filter(s => s.icD10Code !== item.icD10Code));
        } else {
            setSelectedItems([...selectedItems, item]);
        }
    };

    const onImportChronic = useCallback(async(importType: DLImportType) => {
        setIsChronicImportLoading(true);
        const chronicSelected = selectedItems.filter(item => chronic.some(c => c.icD10Code === item.icD10Code));
        await handleImport(chronicSelected, onImportSuccess, onImportFail, importType);
        setIsChronicImportLoading(false);
    },[chronic, selectedItems, handleImport, onImportSuccess, onImportFail]);

    const onImportAcute = useCallback(async(importType: DLImportType) => {
        setIsAcuteImportLoading(true);
        const acuteSelected = selectedItems.filter(item => acute.some(c => c.icD10Code === item.icD10Code));
        await handleImport(acuteSelected, onImportSuccess, onImportFail, importType);
        setIsAcuteImportLoading(false);
    },[acute, selectedItems, handleImport, onImportSuccess, onImportFail]);

    const onImportActiveAndProceed = useCallback(async() => {
        await handleImport(selectedItems, onImportSuccess, onImportFail, DLImportType.ACTIVE);
        onProceedWarning();
    },[selectedItems, handleImport, onImportSuccess, onImportFail, onProceedWarning]);

    const onImportHistoricalAndProceed = useCallback(async() => {
        await handleImport(selectedItems, onImportSuccess, onImportFail, DLImportType.HISTORICAL);
        onProceedWarning();
    },[selectedItems, handleImport, onImportSuccess, onImportFail, onProceedWarning]);

    const handleNext = useCallback(async (importType: DLImportType) => {
        if(importType === DLImportType.ACTIVE) {
            await handleImport(selectedItems, onImportSuccess, onImportFail, DLImportType.ACTIVE);
            isLastStep ? onFinish() : onNext();
        }
        if(importType === DLImportType.HISTORICAL) {
            await handleImport(selectedItems, onImportSuccess, onImportFail, DLImportType.HISTORICAL);
            isLastStep ? onFinish() : onNext();
        }
    },[selectedItems, handleImport, onImportSuccess, onImportFail, onNext, isLastStep, onFinish]);

    if(!visible) return null;

    return (
        <div>
            <div className='d-flex justify-content-between align-items-center'>
                <h4 className='mb-0'>Problem List</h4>
                <div className='d-flex align-items-center'>
                    <div onClick={onSelectAllToggle}
                        className={`me-2 text-nowrap text-decoration-underline fw-bold ${disabledSelectAll && 'opacity-50'}`}
                        style={{ color: '#0070E4', fontSize: '16px', cursor: disabledSelectAll ? 'not-allowed' : 'pointer' }}
                    >
                        {allSelected ? 'Deselect All' : 'Select All'}
                    </div>
                    <DataLookupFeedback
                        section="Problem List"
                        exchangeId={exchangeId}
                        feedbacks={[]}
                    />
                </div>
            </div>
            <SectionHeader
                isImportable
                isImporting={isChronicImportLoading}
                areAllSelected={allChronicSelected}
                title="Chronic"
                selectAllToggle={enabledChronic.length ? onSelectAllChronicToggle : undefined}
                actions={<ProblemListDLImportActions
                    isImporting={isChronicImportLoading}
                    isImportDisabled={!selectedItems.some(item => enabledChronic.some(c => c.icD10Code === item.icD10Code))}
                    onImportActive={() => onImportChronic(DLImportType.ACTIVE)}
                    onImportHistorical={() => onImportChronic(DLImportType.HISTORICAL)}
                />}
            />
            {showLoadingPlaceholder ? <LoadingPlaceholder /> : (
                <SectionTable
                    data={chronic}
                    columns={getColumns(isFullScreen)}
                    isSelectable
                    isImporting={isChronicImportLoading}
                    sort={sort}
                    onSort={onSort}
                    onSelect={onSelectToggle}
                    getRowId={(item) => item.id}
                    selectedItems={selectedItems}
                    maxHeight={isFullScreen ? 368 : undefined}
                />
            )}
            <SectionHeader
                isImportable
                isImporting={isAcuteImportLoading}
                areAllSelected={allAcuteSelected}
                title="Acute"
                selectAllToggle={enabledAcute.length ? onSelectAllAcuteToggle : undefined}
                actions={<ProblemListDLImportActions
                    isImporting={isAcuteImportLoading}
                    isImportDisabled={!selectedItems.some(item => enabledAcute.some(c => c.icD10Code === item.icD10Code))}
                    onImportActive={() => onImportAcute(DLImportType.ACTIVE)}
                    onImportHistorical={() => onImportAcute(DLImportType.HISTORICAL)}
                />}
            />
            {showLoadingPlaceholder ? <LoadingPlaceholder /> : (
                <SectionTable
                    data={acute}
                    columns={getColumns(isFullScreen)}
                    isSelectable
                    isImporting={isAcuteImportLoading}
                    sort={sort}
                    onSort={onSort}
                    onSelect={onSelectToggle}
                    getRowId={(item) => item.id}
                    selectedItems={selectedItems}
                    maxHeight={isFullScreen ? 368 : undefined}
                />
            )}
            <DataLookupWarning
                visible={warningModalVisible}
                onCloseCallback={onCloseWarningModal}
                actions={
                    <DLProblemListWarningActions
                        onImportActiveAndProceed={onImportActiveAndProceed}
                        onImportHistoricalAndProceed={onImportHistoricalAndProceed}
                        onProceed={onProceedWarning}
                    />
                }
            />
            <div className='pt-4 pb-4 d-flex justify-content-end align-items-center'>
                {selectedItems.length ? (
                    <>
                        <CButton
                            className="primary-button px-3 me-1"
                            style={{ fontSize: "14px", paddingTop: "14px", paddingBottom: "14px" }}
                            disabled={navigationDisabled}
                            onClick={() => handleNext(DLImportType.ACTIVE)}
                        >
                            {isLastStep ? 'Import to Active and Finish' : 'Import to Active and Next'}
                        </CButton>
                        <CButton
                            className="primary-button px-3"
                            style={{ fontSize: "14px", paddingTop: "14px", paddingBottom: "14px" }}
                            disabled={navigationDisabled}
                            onClick={() => handleNext(DLImportType.HISTORICAL)}
                        >
                            {isLastStep ? 'Import to Historical and Finish' : 'Import to Historical and Next'}
                        </CButton>
                    </>
                ) : (
                    <CButton
                        className="primary-button px-3"
                        style={{ fontSize: "14px", paddingTop: "14px", paddingBottom: "14px" }}
                        disabled={navigationDisabled}
                        onClick={isLastStep ? onFinish : onNext}
                    >
                        {isLastStep ? 'Close' : 'Next'}
                    </CButton>
                )} 
            </div>
        </div>
    )
}

export default ProblemList
