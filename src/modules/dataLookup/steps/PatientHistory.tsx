import { useMemo, useState, useEffect, useCallback } from 'react'
import moment from "moment";
import { CButton } from "@coreui/react-pro"

import DataLookupService, { DataLookupPatientHistoryModel, CommonDataLookupModel, TDataLookupBulkUpdateRequest } from 'services/DataLookupService';

import { SecondaryButton } from 'components/buttons/SecondaryButton';
import SectionHeader from '../components/SectionHeader';
import SectionTable, { TableColumn } from '../components/SectionTable';
import SectionText from '../components/SectionText';
import DataLookupFeedback from '../components/DataLookupFeedback';
import DLImportActions from '../components/DLImportActions';
import DataLookupWarning, { DLWarningActions } from '../modals/DataLookupWarning';

import { useSuccessAlert, useErrorAlert } from "hooks/useAlert";
import { useService } from "contexts/ServicesContext";
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByString } from "modules/table-sorting/sorting";

import { NOT_MENTIONED } from "constants/globalConstants";

type SocialHistoryDataLookupModel = {
    key: string;
    title: string;
    content: string;
}

const columns:TableColumn<SocialHistoryDataLookupModel>[] = [
    {
        key: 'title',
        label: 'Category',
        sortable: true,
        sortingMethod: sortByString,
        render: (value: string) => <div className='fw-bold' style={{ color: '#6B7A99' }}>{value}</div>,
        xs: 2,
    },
    {
        key: 'content',
        label: 'Description',
        xs: 9
    }
];

type PatientHistoryDataLookupProps = {
    visible: boolean,
    data: DataLookupPatientHistoryModel,
    patientId: string,
    isFullScreen: boolean,
    fetchDataLookup: () => Promise<void>,
    setIsUnsaved: (value: boolean) => void,
    warningModalVisible: boolean,
    onCloseWarningModal: () => void,
    onProceedWarning: () => void,
    resetEncounterDataLookup?: () => Promise<void>,
    navigationDisabled: boolean,
    onPrev: () => void,
    onNext: () => void
}

const PatientHistory = ({
    visible,
    data,
    patientId,
    isFullScreen,
    fetchDataLookup,
    setIsUnsaved,
    warningModalVisible,
    onCloseWarningModal,
    onProceedWarning,
    resetEncounterDataLookup,
    navigationDisabled,
    onPrev,
    onNext
}: PatientHistoryDataLookupProps) => {
    const dataLookupService = useService(DataLookupService);
    const { sort, onSort } = useSortingByColumn({key: 'medicalDate', order: 'desc' });
    const { family_history, surgical_history, social_history } = data;
    const onImportFamilySuccess = useSuccessAlert('Family History Imported Successfully');
    const onImportFamilyFail = useErrorAlert('Error importing Family History');

    const onImportSurgicalSuccess = useSuccessAlert('Surgical History Imported Successfully');
    const onImportSurgicalFail = useErrorAlert('Error importing Surgical History');

    const onImportSocialSuccess = useSuccessAlert('Social History Imported Successfully');
    const onImportSocialFail = useErrorAlert('Error importing Social History');

    const [ isFamilyImporting, setIsFamilyImporting ] = useState(false);
    const [ isSurgicalImporting, setIsSurgicalImporting ] = useState(false);
    const [ isSocialImporting, setIsSocialImporting ] = useState(false);

    const [ selectedItems, setSelectedItems ] = useState<SocialHistoryDataLookupModel[]>([]);

    const {socialHistory, enabledItems} = useMemo(() => {
        if (!social_history) return {
            socialHistory: [],
            enabledItems: []
        };

        const socialHistory = Object.entries(social_history)
            .filter(([_, items]) => items.length > 0)
            .map(([key, items]) => ({
                key,
                title: key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
                content: items.map((item:CommonDataLookupModel):string => item.content).join(' '),
                disabled: items.every((item:CommonDataLookupModel):boolean => item.isImported)
            }));

        const enabledItems = socialHistory.filter(c => !c.disabled);
        return {
            socialHistory,
            enabledItems
        }
    }, [social_history]);

    // preselect enabled items
    useEffect(() => {
        if(visible) setSelectedItems(enabledItems);;
    },[visible, enabledItems]);

    const {
        familyHistoryExchangeId,
        surgicalHistoryExchangeId,
        socialHistoryExchangeId
    } = useMemo(() => {
        let familyHistoryExchangeId: string = '';
        let surgicalHistoryExchangeId: string = '';
        let socialHistoryExchangeId: string = '';
        if(family_history.length > 0) {
            familyHistoryExchangeId = family_history[0].chatExchangeId || '';
        }
        if(surgical_history.length > 0) {
            surgicalHistoryExchangeId = surgical_history[0].chatExchangeId || '';
        }
        const allSocialHistory = Object.values(social_history).flat();
        if(allSocialHistory.length > 0) {
            socialHistoryExchangeId = allSocialHistory[0].chatExchangeId || '';
        }

        return {
            familyHistoryExchangeId,
            surgicalHistoryExchangeId,
            socialHistoryExchangeId
        }
    }, [family_history, surgical_history, social_history]);

    const {
        familyHistoryImportedItems,
        surgicalHistoryImportedItems,
        familyHistoryTextArray,
        surgicalHistoryTextArray
    } = useMemo(() => {
        return {
            familyHistoryImportedItems: family_history.filter((item: CommonDataLookupModel):boolean => item.isImported),
            surgicalHistoryImportedItems: surgical_history.filter((item: CommonDataLookupModel):boolean => item.isImported),
            familyHistoryTextArray: family_history.map((item: CommonDataLookupModel):string => item.content),
            surgicalHistoryTextArray: surgical_history.map((item: CommonDataLookupModel):string => {
                let date:string;
                if (item.medicalDate && typeof item.medicalDate === 'string' && moment(item.medicalDate).isValid()) {
                    date = moment.utc(item.medicalDate).format('MM/DD/YYYY');
                } else {
                    date = NOT_MENTIONED
                }
                return `${date}: ${item.content}`
            })
        }
        
    }, [family_history, surgical_history]);

    // trigger unsaved
    useEffect(() => {
        if(visible) {
            setIsUnsaved(selectedItems.length > 0 || !familyHistoryImportedItems.length || !surgicalHistoryImportedItems.length);
        }
    },[visible, familyHistoryImportedItems.length, selectedItems.length, surgicalHistoryImportedItems.length, setIsUnsaved]);

    const onImportFamilyHistory = useCallback(async () => {
        if(familyHistoryImportedItems.length > 0) return;

        setIsFamilyImporting(true);
        const request:TDataLookupBulkUpdateRequest = {
            dataLookupIds: family_history.map((item: CommonDataLookupModel):string => item.id),
            isImported: true
        }
        const result = await dataLookupService.UpdateDataLookup(patientId, request);
        if(result.succeeded) {
            // toast message
            onImportFamilySuccess();

            await fetchDataLookup();
            // reset encounter page data
            if(resetEncounterDataLookup) await resetEncounterDataLookup();
        } else {
            onImportFamilyFail();
        }
        setIsFamilyImporting(false);
    },[familyHistoryImportedItems, dataLookupService, family_history, fetchDataLookup, onImportFamilyFail, onImportFamilySuccess, patientId, resetEncounterDataLookup])

    const onImportSurgicalHistory = useCallback(async () => {
        if(surgicalHistoryImportedItems.length > 0) return;

        setIsSurgicalImporting(true);
        const request:TDataLookupBulkUpdateRequest = {
            dataLookupIds: surgical_history.map((item: CommonDataLookupModel):string => item.id),
            isImported: true
        }
        const result = await dataLookupService.UpdateDataLookup(patientId, request);
        if(result.succeeded) {
            // toast message
            onImportSurgicalSuccess();

            await fetchDataLookup();
            // reset encounter page data
            if(resetEncounterDataLookup) await resetEncounterDataLookup();
        } else {
            onImportSurgicalFail();
        }
        setIsSurgicalImporting(false);
    }, [surgicalHistoryImportedItems.length, dataLookupService, fetchDataLookup, onImportSurgicalFail, onImportSurgicalSuccess, patientId, resetEncounterDataLookup, surgical_history])

    const onImportSocialHistory = useCallback( async () => {
        if(selectedItems.length === 0) return;

        setIsSocialImporting(true);
        const keys = selectedItems.map(item => item.key);
        const socialHistoryIds = Object.entries(social_history)
            .filter(([key]) => keys.includes(key))
            .map(([_, items]) => items.map((item:CommonDataLookupModel):string => item.id))
            .flat();
        const request:TDataLookupBulkUpdateRequest = {
            dataLookupIds: socialHistoryIds,
            isImported: true
        }
        const result = await dataLookupService.UpdateDataLookup(patientId, request);
        if(result.succeeded) {
            // toast message 
            onImportSocialSuccess();

            await fetchDataLookup();
            // reset encounter page data
            if(resetEncounterDataLookup) resetEncounterDataLookup();
            // reset state
            setSelectedItems([]);
        } else {
            onImportSocialFail();
        }
        setIsSocialImporting(false);
    },[
        selectedItems,
        social_history,
        patientId,
        dataLookupService,
        onImportSocialFail,
        onImportSocialSuccess,
        fetchDataLookup,
        setIsSocialImporting,
        resetEncounterDataLookup
    ]);

    const areAllSelected = useMemo(() => {
        if(enabledItems.length === 0) return false;

        return selectedItems.length === enabledItems.length
    },[selectedItems.length, enabledItems.length]);

    const onSelectAllToggle = () => {
        if(areAllSelected) {
            setSelectedItems([]);
        } else {
            setSelectedItems([...enabledItems]);
        }
    }

    const onSelectToggle = (item:SocialHistoryDataLookupModel) => {
        if(selectedItems.some(s => s.key === item.key)) {
            setSelectedItems(selectedItems.filter(s => s.key !== item.key));
        } else {
            setSelectedItems([...selectedItems, item]);
        }
    }

    const onImportAndProceed = useCallback(async () => {
        await onImportSocialHistory();
        await onImportFamilyHistory();
        await onImportSurgicalHistory();
        onProceedWarning();
    },[onImportFamilyHistory, onImportSocialHistory, onImportSurgicalHistory, onProceedWarning]);

    const handleNext = useCallback(async () => {
        await onImportSocialHistory();
        await onImportFamilyHistory();
        await onImportSurgicalHistory();
        onNext();
    },[onImportFamilyHistory, onImportSocialHistory, onImportSurgicalHistory, onNext]);

    if(!visible) return null;

    return (
        <div>
            <SectionHeader
                isImportable
                isImporting={isFamilyImporting}
                isImported={familyHistoryImportedItems.length > 0}
                title="Family History"
                feedbackComponent={<DataLookupFeedback
                    section="Family History"
                    exchangeId={familyHistoryExchangeId}
                    feedbacks={[]}
                />}
                actions={<DLImportActions
                    isImporting={isFamilyImporting}
                    isImportDisabled={!familyHistoryTextArray.length || familyHistoryImportedItems.length > 0}
                    onImport={onImportFamilyHistory}
                />}
            />
            <SectionText textArray={familyHistoryTextArray}/>
            <SectionHeader
                isImportable
                isImporting={isSurgicalImporting}
                isImported={surgicalHistoryImportedItems.length > 0}
                title="Surgical History"
                feedbackComponent={<DataLookupFeedback
                    section="Surgical History"
                    exchangeId={surgicalHistoryExchangeId}
                    feedbacks={[]}
                />}
                actions={<DLImportActions
                    isImporting={isSurgicalImporting}
                    isImportDisabled={!surgicalHistoryTextArray.length || surgicalHistoryImportedItems.length > 0}
                    onImport={onImportSurgicalHistory}
                />}
            />
            <SectionText textArray={surgicalHistoryTextArray}/>
            <SectionHeader
                isImportable
                isImporting={isSocialImporting}
                title="Social History"
                selectAllToggle={enabledItems.length ? onSelectAllToggle : undefined}
                areAllSelected={areAllSelected}
                feedbackComponent={<DataLookupFeedback
                    section="Social History"
                    exchangeId={socialHistoryExchangeId}
                    feedbacks={[]}
                />}
                actions={<DLImportActions
                    isImporting={isSocialImporting}
                    isImportDisabled={!selectedItems.length}
                    onImport={onImportSocialHistory}
                />}
            />
            <SectionTable
                data={socialHistory}
                columns={columns}
                isSelectable
                isImporting={isSocialImporting}
                sort={sort}
                onSort={onSort}
                onSelect={onSelectToggle}
                selectedItems={selectedItems}
                maxHeight={isFullScreen ? 400 : undefined}
                getRowId={(item:SocialHistoryDataLookupModel) => item.key}
            />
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
                {Boolean(selectedItems.length || !familyHistoryImportedItems.length || !surgicalHistoryImportedItems.length) ? (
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

export default PatientHistory
