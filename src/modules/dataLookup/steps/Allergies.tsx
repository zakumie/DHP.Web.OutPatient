import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import moment from "moment";
import { CButton } from "@coreui/react-pro"

import DataLookupService, { CommonDataLookupModel, TDataLookupBulkUpdateRequest } from 'services/DataLookupService';
import PatientAllergyService, { PatientAllergyRequest } from 'services/PatientAllergyService';


import { SecondaryButton } from 'components/buttons/SecondaryButton';
import SectionHeader from '../components/SectionHeader';
import SectionTable, { TableColumn } from '../components/SectionTable';
import DataLookupFeedback from '../components/DataLookupFeedback';
import LoadingPlaceholder from '../components/LoadingPlaceholder';
import DLImportActions from '../components/DLImportActions';
import DataLookupWarning, { DLWarningActions } from '../modals/DataLookupWarning';

import { useSuccessAlert, useErrorAlert } from "hooks/useAlert";
import { useService } from "contexts/ServicesContext";
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByDateOrString, sortByString } from "modules/table-sorting/sorting";
import { toUTCMidnight } from 'helpers/GlobalHelper';

import { DATASOURCE_ALTEA, DATASOURCE_HEALTH_GORILLA, DL_MAX_LENGTH_CONTENT_ALLERGY } from "constants/globalConstants";
import { EDataLookupStepKey } from '../types/steps';
import { Allergy } from 'views/patient/patientChartBody/components/tables/AllergyTable/allergies';

type AllergiesDataLookupProps = {
    visible: boolean
    patientId: string,
    orgId: string,
    data: CommonDataLookupModel[],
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
        label: 'Allergies',
        sortable: true,
        sortingMethod: sortByString,
        xs: 7,
    },
    {
        key: 'medicalDate',
        label: 'Onset',
        sortable: true,
        sortingMethod: sortByDateOrString,
        xs: 4,
    }
];

const Allergies = ({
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
}: AllergiesDataLookupProps) => {
    const onImportSuccess = useSuccessAlert('Allergies Imported Successfully');
    const onImportFail = useErrorAlert('Error importing Allergies');
    const { sort, onSort } = useSortingByColumn({key: 'medicalDate', order: 'desc' });
    const dataLookupService = useService(DataLookupService);
    const patientservice = useService(PatientAllergyService);

    const [ selectedItems, setSelectedItems ] = useState<CommonDataLookupModel[]>([]);
    const [ existingItems, setExistingItems ] = useState<Allergy[]>([]);
    const [ isExistingLoading, setIsExistingLoading ] = useState(false);
    const [ isImportLoading, setIsImportLoading ] = useState(false);

    const { allergies, enabledItems, exchangeId } = useMemo(() => {
        const allergies = data.map(item => ({
            ...item,
            disabled: existingItems.some(existItem => item.content.length > DL_MAX_LENGTH_CONTENT_ALLERGY ? item.content.includes(existItem.allergen.slice(0, (DL_MAX_LENGTH_CONTENT_ALLERGY - 3))) : existItem.allergen === item.content)
        }))
        const enabledItems = allergies.filter(c => !c.disabled);
        let exchangeId:string = '';
        if(data.length > 0) {
            exchangeId = data[0].chatExchangeId || '';
        }
        return {
            allergies,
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
            const data:Allergy[] = await patientservice.GetPatientAllergiesById(patientId);
            if(data) {
                const items = data.filter((item:Allergy) =>  item.dataSource !== DATASOURCE_HEALTH_GORILLA);
                setExistingItems(items);
            }
            setIsExistingLoading(false);
        }
    },[patientId, patientservice]);

    // init existing items
    useEffect(() => {
        if(visible) fetchData();
    },[fetchData, visible]);

    // preselect all enabled items
    useEffect(() => {
        if(visible) setSelectedItems(enabledItems);
    },[enabledItems, visible]);

    // trigger unsaved
    useEffect(() => {
        if(visible) setIsUnsaved(selectedItems.length > 0);
    },[selectedItems.length, setIsUnsaved, visible]);

    const handleImport = useCallback(async ():Promise<void> => {
        setIsImportLoading(true);

        // add patient allergies
        let payload:PatientAllergyRequest[] = [];
        for(const item of selectedItems) {
            const onsetDate = item.medicalDate && moment(item.medicalDate).isValid()
                ? toUTCMidnight(new Date(item.medicalDate))
                : toUTCMidnight(new Date());
            const request:PatientAllergyRequest = {
                patientId: patientId,
                dataSource: DATASOURCE_ALTEA,
                dataSourceOrgId: orgId,
                allergen: item.content.length > DL_MAX_LENGTH_CONTENT_ALLERGY ? `${item.content.slice(0, (DL_MAX_LENGTH_CONTENT_ALLERGY-3))}...` : item.content,
                onsetDate: onsetDate as Date
            };
            payload.push(request)
        }
        const response = await patientservice.PostPatientAllergies(payload);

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
            if(onImport) onImport(EDataLookupStepKey.Allergies);
            // reset state
            setSelectedItems([]);
        } else {
            onImportFail();
        }
        setIsImportLoading(false);
    },[fetchData, onImportFail, onImportSuccess, resetPatientPageData, orgId, patientId, selectedItems, patientservice, dataLookupService, onImport]);

    const onSelectAllToggle = () => {
        if(areAllSelected) {
            setSelectedItems([]);
        } else {
            setSelectedItems([...enabledItems]);
        }
    }

    const onSelectToggle = (item: CommonDataLookupModel) => {
        if(selectedItems.some(s => s.content === item.content)) {
            setSelectedItems(selectedItems.filter(s => s.content !== item.content));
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
                isImporting={isImportLoading}
                areAllSelected={areAllSelected}
                title="Allergies"
                selectAllToggle={enabledItems.length ? onSelectAllToggle : undefined}
                feedbackComponent={<DataLookupFeedback
                    section="Allergies"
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
                    data={allergies}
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

export default memo(Allergies)
