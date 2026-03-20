import { useState, useEffect, useCallback, useMemo } from 'react'
import moment from "moment";
import { CButton } from "@coreui/react-pro"

import DataLookupService, { CommonDataLookupModel, TDataLookupBulkUpdateRequest } from 'services/DataLookupService';
import PatientImmunizationService, { PatientImmunizationRequest } from 'services/PatientImmunizationService';


import { useSuccessAlert, useErrorAlert } from "hooks/useAlert";
import { useService } from "contexts/ServicesContext";

import { SecondaryButton } from 'components/buttons/SecondaryButton';
import LoadingPlaceholder from '../components/LoadingPlaceholder';
import SectionHeader from '../components/SectionHeader';
import SectionTable, { TableColumn } from '../components/SectionTable';
import DataLookupFeedback from '../components/DataLookupFeedback';
import DLImportActions from '../components/DLImportActions';
import DataLookupWarning, { DLWarningActions } from '../modals/DataLookupWarning';

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByDate, sortByDateOrString, sortByString } from "modules/table-sorting/sorting";
import { toUTCMidnight } from 'helpers/GlobalHelper';

import { DATASOURCE_ALTEA, DATASOURCE_HEALTH_GORILLA, DL_MAX_LENGTH_CONTENT_IMMUNIZATION } from "constants/globalConstants";
import { EDataLookupStepKey } from '../types/steps';
import { Immunization } from 'views/patient/patientChartBody/components/tables/ImmunizationsTable/immunization';

type ImmunizationsDataLookupProps = {
    visible: boolean
    patientId: string,
    data: CommonDataLookupModel[],
    orgId: string,
    isFullScreen: boolean
    resetPatientPageData: () => void,
    setIsUnsaved: (value: boolean) => void,
    warningModalVisible: boolean,
    onCloseWarningModal: () => void,
    onProceedWarning: () => void,
    onImport?: (sectionKey: EDataLookupStepKey) => void,
    navigationDisabled: boolean,
    onPrev: () => void,
    onNext: () => void
}

const columns:TableColumn<CommonDataLookupModel>[] = [
    {
        key: 'content',
        label: 'Immunizations',
        sortable: true,
        sortingMethod: sortByString,
        xs: 7,
    },
    {
        key: 'medicalDate',
        label: 'Date',
        sortable: true,
        sortingMethod: sortByDateOrString,
        xs:4,
    },
];

const Immunizations = ({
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
    onPrev,
    onNext
}: ImmunizationsDataLookupProps) => {
    const onImportSuccess = useSuccessAlert('Immunizations Imported Successfully');
    const onImportFail = useErrorAlert('Error importing Immunizations');
    const { sort, onSort } = useSortingByColumn({key: 'medicalDate', order: 'desc' });
    const dataLookupService = useService(DataLookupService);
    const patientService = useService(PatientImmunizationService);

    const [ selectedItems, setSelectedItems ] = useState<CommonDataLookupModel[]>([]);
    const [ existingItems, setExistingItems ] = useState<Immunization[]>([]);
    const [ isExistingLoading, setIsExistingLoading ] = useState(false);
    const [ isImportLoading, setIsImportLoading ] = useState(false);

    const { immunizations, enabledItems, exchangeId} = useMemo(() => {
        const immunizations = data.map(item => ({
            ...item,
            disabled: existingItems.some(existItem => item.content.length > DL_MAX_LENGTH_CONTENT_IMMUNIZATION ? item.content.includes(existItem.immunization.slice(0, (DL_MAX_LENGTH_CONTENT_IMMUNIZATION - 3))) : existItem.immunization === item.content)
        }))
        const enabledItems = immunizations.filter(c => !c.disabled);
        let exchangeId:string = '';
        if(data.length > 0) {
            exchangeId = data[0].chatExchangeId || '';
        }   
        return {
            immunizations,
            enabledItems,
            exchangeId
        }
    }, [data, existingItems]);

    const areAllSelected = useMemo(() => {
        if(enabledItems.length === 0) return false;

        return selectedItems.length === enabledItems.length
    },[selectedItems.length, enabledItems.length]);

    const showLoadingPlaceholder = (isExistingLoading && !isImportLoading) 

    const fetchData = useCallback(async ():Promise<void> => {
        if (patientId) {
            setIsExistingLoading(true);
            const data:Immunization[] = await patientService.GetPatientImmunizationsById(patientId);
            if(data) {
                const items = data.filter((item:Immunization) =>  item.dataSource !== DATASOURCE_HEALTH_GORILLA);
                setExistingItems(items);
            }
            setIsExistingLoading(false);
        }
    },[patientId, patientService]);

    // init existing items
    useEffect(() => {
        if (visible) fetchData();
    },[fetchData, visible]);

    // preselect enabled items
    useEffect(() => {
        if(visible) setSelectedItems(enabledItems);
    },[enabledItems, visible]);

    // trigger unsaved
    useEffect(() => {
        if(visible) setIsUnsaved(selectedItems.length > 0);
    },[selectedItems.length, setIsUnsaved, visible]);

    const handleImport = useCallback(async ():Promise<void> => {
        setIsImportLoading(true);

        // add patient immunizations
        let payload:PatientImmunizationRequest[] = [];

        // create the new array of selectedItems but sorted by date using sortByDate
        const selectedItemsMapped = selectedItems.map(item => ({
            ...item,
            medicalDate: item.medicalDate && moment(item.medicalDate).isValid()
                ? toUTCMidnight(new Date(item.medicalDate))
                : toUTCMidnight(new Date())
        }))
        // sort by date
        const sortedSelectedItems = sortByDate(selectedItemsMapped, 'medicalDate', 'desc');

        for(const item of sortedSelectedItems) {
            // deduplicate selected items by content
            if(payload.some(s => s.immunization === item.content)) continue;

            const request:PatientImmunizationRequest = {
                patientId, 
                dataSource: DATASOURCE_ALTEA,
                dataSourceOrgId: orgId,
                immunization: item.content.length > DL_MAX_LENGTH_CONTENT_IMMUNIZATION ? `${item.content.slice(0, (DL_MAX_LENGTH_CONTENT_IMMUNIZATION-3))}...` : item.content,
                administrationDateTime: item.medicalDate
            };
            payload.push(request)
        }
        const response = await patientService.PostPatientImmunizations(payload);

        // update data lookup records with isImported = 1
        let result;
        if(response.succeeded) {
            const request:TDataLookupBulkUpdateRequest = {
                dataLookupIds: selectedItems.map((item: CommonDataLookupModel):string => item.id),
                isImported: true
            }
            result = await dataLookupService.UpdateDataLookup(patientId, request);
        }

        if (response.succeeded && result && result.succeeded) {
            // toast message
            onImportSuccess();
            // re-fetch Problems
            await fetchData();
            // reset patient page data
            resetPatientPageData();
            // reset encounter page data
            if(onImport) onImport(EDataLookupStepKey.Immunizations);
            // reset state
            setSelectedItems([]);
        } else {
            onImportFail();
        }
        setIsImportLoading(false);
    },[fetchData, onImportFail, onImportSuccess, resetPatientPageData, orgId, patientId, selectedItems, patientService, dataLookupService, onImport]);

    const onSelectAllToggle = () => {
        if(areAllSelected) {
            setSelectedItems([]);
        } else {
            setSelectedItems([...enabledItems]);
        }
    }

    const onSelectToggle = (item: CommonDataLookupModel) => {
        if(selectedItems.some(s => s.id === item.id)) {
            setSelectedItems(selectedItems.filter(s => s.id !== item.id));
        } else {
            setSelectedItems([...selectedItems, item]);
        }
    };

    const onImportAndProceed = useCallback(async () => {
        await handleImport();
        onProceedWarning();
    },[handleImport, onProceedWarning]);

    const handleNext = useCallback(async () => {
        await handleImport();
        onNext();
    },[handleImport, onNext]);

    if(!visible) return null;

    return (
        <div>
            <SectionHeader
                isImportable
                title="Immunizations"
                isImporting={isImportLoading}
                areAllSelected={areAllSelected}
                selectAllToggle={enabledItems.length ? onSelectAllToggle : undefined}
                feedbackComponent={<DataLookupFeedback
                    section="Immunizations"
                    exchangeId={exchangeId}
                    feedbacks={[]}
                />}
                actions={<DLImportActions
                    isImportDisabled={!selectedItems.length}
                    isImporting={isImportLoading}
                    onImport={handleImport}
                />}
            />
            {showLoadingPlaceholder ? <LoadingPlaceholder /> : (
                <SectionTable
                    data={immunizations}
                    columns={columns}
                    isSelectable
                    isImporting={isImportLoading}
                    sort={sort}
                    onSort={onSort}
                    onSelect={onSelectToggle}
                    getRowId={(item) => item.id}
                    selectedItems={selectedItems}
                    maxHeight={isFullScreen ? 800 : undefined}
                />
            )}
            <DataLookupWarning
                visible={warningModalVisible}
                onCloseCallback={onCloseWarningModal}
                actions={
                    <DLWarningActions
                        onImportAndProceed={onImportAndProceed}
                        onProceed={onProceedWarning}
                    />
                }
            />
            <div className='pt-4 pb-4 d-flex justify-content-end align-items-center'>
                <SecondaryButton
                    disabled={navigationDisabled}
                    className="me-2 px-3"
                    style={{ fontSize: "14px", paddingTop: "10px", paddingBottom: "9px" }}
                    onClick={onPrev}
                >
                    Previous
                </SecondaryButton>
                {selectedItems.length ? (
                    <CButton
                        className="primary-button px-3 me-1"
                        style={{ fontSize: "14px", paddingTop: "14px", paddingBottom: "14px" }}
                        disabled={navigationDisabled}
                        onClick={handleNext}
                    >
                        Import and Next
                    </CButton>
                ) : (
                    <CButton
                        className="primary-button px-3"
                        style={{ fontSize: "14px", paddingTop: "14px", paddingBottom: "14px" }}
                        disabled={navigationDisabled}
                        onClick={onNext}
                    >
                        Next
                    </CButton>
                )}
            </div>
        </div>
    )
}

export default Immunizations
