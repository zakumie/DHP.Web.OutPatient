import { useEffect, useCallback, useState, useMemo, useRef, CSSProperties } from "react";
import { useSelector } from "react-redux";
import {
    CCard,
    CCardBody,
    CCol,
    CFormCheck,
    CFormSelect,
    CRow,
    CTooltip,
    CModal,
    CModalBody,
    CButton,
    CMultiSelect,
    CDropdownToggle,
    CDropdownMenu,
    CDropdown
} from "@coreui/react-pro";
import { SorterValue, ColumnFilterValue } from "@coreui/react-pro/dist/components/smart-table/CSmartTableInterface";
import CIcon from '@coreui/icons-react';
import { cilCheckCircle, cisCheckCircle } from '@coreui/icons-pro';
import moment from 'moment';
import { init, t } from "i18next";

import Grid from "../components/grid/Grid";
import configData from '../config.json';
import { GetReferencesSelectOptionsByTypeName, HasUserPermission, sortSelectOption } from "../helpers/GlobalHelper";
import AdmissionService, { Admission, EncounterDetails, PatientInfo } from "../services/AdmissionService";
import { useMultiState } from "../hooks/useMultiState";
import { RootState } from "../reducers";
import { SelectOption } from "../components/form/SelectControl";
import { IdentityResult, KeyValuePair, User } from "../services/AdministrationService";
import { RedirectToPatient, RedirectToNote, RedirectToProviderChat } from "../helpers/MenuHelper";
import { OrgTypeRefId, PatientListFilter, ProviderChatType } from "../constants/enums";
import {
    applyPatientFilter, getLastSeenDays, PatientListIndicators, calcDaysToDos,
    SVN_FILTER_OPTION,
    SVN_SELECTED_FACILITY,
    SVN_PATIENT_LIST_SORTING_COLUMN,
    SVN_PATIENT_LIST_SORTING_DIRECTION,
    SVN_PATIENT_LIST_ROOM_INPUT,
    SVN_PATIENT_LIST_PATIENT_NAME_INPUT,
    SVN_PATIENT_LIST_LAST_SEEN_PHYSICIAN,
    SVN_PATIENT_LIST_LAST_SEEN_APP,
    SVN_PATIENT_LIST_SELECTED_PATIENTS,
    SVN_PATIENT_LIST_OTHER_SELECTED,
    SVN_PATIENT_LIST_RELOAD_FLAG,
    SVN_SELECTED_CARE_TYPES,
    SVN_SELECTED_TAGS,
    formatPatientName,
    formatProviderName,
    FilterCondition,
    buildFilterPredicate,
    buildTagsTree,
    buildCareTypesTree,
    generateCareTypeLabel,
    generateTagLabel,
    ALL_OPTION,
    CARE_TYPE_KEYS,
    renderHorizontalRuleIcon,
    renderAddIcon,
    renderFileDownloadIcon,
} from "../helpers/PatientListHelper";
import { useGlobalContext } from "../hooks/useCustomContexts";
import PersonService from "../services/PersonService";
import { Severity } from "../components/notifications/GeneralSnackBar";
import { ModalHeader } from "../components/modals/ModalHeader";
import { ModalFooter } from "../components/modals/ModalFooter";
import { patientListItemId, SVN_ROUNDING_SELECTED_FACILITY } from "../constants/globalConstants";
import { useFetchEncounter } from "modules/encounters/useFetchEncounter";
import { useFetchPatient } from "modules/patients/useFetchPatient";
import { DeleteModal } from "../components/modals/DeleteModal";
import PatientListService, { AddToListModel } from "../services/PatientListService";
import OrganizationService from "services/OrganizationService";
import { LogScreen } from "services/AuditLogService";
import { careTypeHashmap, careTypeRefIdToLabelHashmap } from "views/caretypehistory/utils";
import { CareTypeHistoryModal } from "views/caretypehistory/CareTypeHistoryModal";
import ReferenceService, { OrganizationReference, Reference, } from "services/ReferenceService";
import { writeAuditLog } from "helpers/LogHelper";
import { SecondaryIconButton } from "components/buttons/SecondaryIconButton";
import MenuSecondaryButton from "components/buttons/MenuSecondaryButton";
import PatientTag from "views/patient/PatientTag";
import { Badge, Box } from "@mui/material";
import HierarchySelectTreeView from "../components/tree/HierarchySelectTreeView";
import { getAllIds, TreeInfo } from "../helpers/TreeHelper";
import { useService } from "../contexts/ServicesContext";
import { checkLeave, getConsentStatusReferences } from "helpers/PatientHelper";
import { saveAs } from 'file-saver';
import { buildPatientTags } from "helpers/PatientTagHelper";
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import { messagingHelper } from "views/messaging/MessagingHelper";
import { useProviderChatContext } from "./provider-chat/ProviderChatContext";
import { ChatItem, providerChatService } from "services/ProviderChatService";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
interface PatientTableData extends PatientInfo {
    _selected?: boolean;
}

export default function PatientList() {
    const currentUser = useSelector((state: RootState) => state.auth.user) as User;
    const selectedPhysiciansFilterStorageValue = sessionStorage.getItem(SVN_PATIENT_LIST_LAST_SEEN_PHYSICIAN);
    const selectedAppsFilterStorageValue = sessionStorage.getItem(SVN_PATIENT_LIST_LAST_SEEN_APP);
    const selectedPatientsStorageValue = sessionStorage.getItem(SVN_PATIENT_LIST_SELECTED_PATIENTS);
    const selectedOtherProviderStorageValue = sessionStorage.getItem(SVN_PATIENT_LIST_OTHER_SELECTED);
    
    const patientListReloadFlag = sessionStorage.getItem(SVN_PATIENT_LIST_RELOAD_FLAG);

    const personService = useService(PersonService);
    const patientListService = useService(PatientListService);
    const orgService = useService(OrganizationService);
    const admissionService = useService(AdmissionService);
    const refService = useService(ReferenceService)
    const { signalRconnection, hasAssignInboxFunction } = useProviderChatContext();
    
    const selectedLastSeenPhysicians = selectedPhysiciansFilterStorageValue && selectedPhysiciansFilterStorageValue.length ? selectedPhysiciansFilterStorageValue.split(',') : [];
    const selectedLastSeenAPP = selectedAppsFilterStorageValue && selectedAppsFilterStorageValue.length ? selectedAppsFilterStorageValue.split(',') : [];
    const initialState = {
        selectedFacilityOption: sessionStorage.getItem(SVN_SELECTED_FACILITY) ?? "",
        selectedFilter: sessionStorage.getItem(SVN_FILTER_OPTION) ?? "",
        facilityOptions: undefined as SelectOption[] | undefined,
        facilities: [],
        consultOptions: [] as KeyValuePair[],
        patients: undefined as PatientTableData[] | undefined,
        isLoaded: false,
        selectedPatients: [] as PatientInfo[],
        isPatientsInMyOrgSelected: false,
        createAppointmentVisible: false,
        clearPatientsConfirmationModalVisible: false,
        sortingColumn: sessionStorage.getItem(SVN_PATIENT_LIST_SORTING_COLUMN) ?? "severity" as string | undefined,
        sortingDirection: sessionStorage.getItem(SVN_PATIENT_LIST_SORTING_DIRECTION) ?? "desc" as "desc" | "asc" | undefined,
        notcontractPatient: {} as Record<string, boolean>,
        isSaving: false,
        previewEncounterId: undefined as string | undefined,
        previewPatientId: undefined as string | undefined,
        modalVisible: false,
        patientsWithProviderStatusChanged: new Set<string>(),
        careTypes: [] as SelectOption[],
        patientCareTypes: {} as Record<string, string>,
        selectedAdmissionId: "",
        priorSelectedCareTypeId: "",
        columnFilterValue: {
            roomnumber: sessionStorage.getItem(SVN_PATIENT_LIST_ROOM_INPUT) ?? "",
            patientname: sessionStorage.getItem(SVN_PATIENT_LIST_PATIENT_NAME_INPUT) ?? "",
            lastseenbyphysician: selectedLastSeenPhysicians,
            lastseenbyapp: selectedLastSeenAPP
        } as ColumnFilterValue,
        selectedPhysiciansFilter: selectedLastSeenPhysicians,
        selectedAppsFilter: selectedLastSeenAPP,
        isLastSeenPhysicianFilterInitComplete: false as boolean,
        isLastSeenAPPFilterInitComplete: false as boolean,
        employedAtTaxonomyCodeValues: new Set<string>(),
        practiceTypes: [] as OrganizationReference[],
        selectedCareTypes: (() => {
            let selectedTypes: string[] = [];
            const storedTypes = sessionStorage.getItem(SVN_SELECTED_CARE_TYPES);
            if (storedTypes) {
                selectedTypes = storedTypes.split(',');
            }
            return selectedTypes;
        })(),
        careTypesTree: undefined as TreeInfo | undefined,
        selectedCareTypeLabel: "",
        selectedTags: (() => {
            let selectedTags: string[] = [];
            const storedTags = sessionStorage.getItem(SVN_SELECTED_TAGS);
            if (storedTags) {
                selectedTags = storedTags.split(',');
            }
            return selectedTags;
        })(),
        tagsTree: undefined as TreeInfo | undefined,
        selectedTagLabel: "",
        loadingTagsData: false,
        ignoreCache: false,
        refSuffix: [] as Reference[],
        createdTopicReceived: null as any,
        markReadChatMessage: null as any,
        updateTopicReceived: null as any,
        notificationDeletedReceived: null as any,
    };
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const { previewEncounterId, previewPatientId } = componentState;
    const [previewEncounter] = useFetchEncounter(previewEncounterId);
    const [previewPatient] = useFetchPatient(previewPatientId);
    const [orgTypeId, setOrgTypeId] = useState<number | null>(null);

    const physicianFilterCallbackRef = useRef<((value: any) => void) | null>(null);
    const appFilterCallbackRef = useRef<((value: any) => void) | null>(null);
    const consentStatusRefs = useRef<Reference[]>([]);

    const globalInfo = useGlobalContext();
    const connectedUser: User = useSelector((state: RootState) => state.auth.user);
    const claims = connectedUser?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;

    const canCreateAppointment = HasUserPermission(configData.PERMISSIONS.CREATE_APPOINTMENT, globalInfo?.Permissions);
    const canCreateEncounter = HasUserPermission(configData.PERMISSIONS.CREATE_ENCOUNTER, globalInfo?.Permissions);
    const canRemovePatientFromList = HasUserPermission(configData.PERMISSIONS.REMOVE_PATIENT_FROM_ORG_LIST, globalInfo?.Permissions);
    const hasNotContractPatient = canRemovePatientFromList || HasUserPermission(configData.PERMISSIONS.NOT_CONTRACTED_PATIENT, globalInfo?.Permissions);
    const canClearPatientFromConsultsList = HasUserPermission(configData.PERMISSIONS.CLEAR_CONSULT_PATIENT, globalInfo?.Permissions);

    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    useEffect(()=>{
            refService.GetReferencesByTypeName(configData.REFERENCE_TYPES.SUFFIX).then((data)=>{
                handleIndividualChange(data, "refSuffix");
            })
    }, [refService])
    useEffect(() => {
        if (!signalRconnection) return;

        signalRconnection?.on("MarkReadChatMessage", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "markReadChatMessage");
        });
        signalRconnection?.on("CreateTopic", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "createdTopicReceived");
        });
        signalRconnection?.on("UpdateTopic", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "updateTopicReceived");
        });
        signalRconnection?.on("NotificationDeleted", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "notificationDeletedReceived");
        })
    }, [signalRconnection])
    useEffect(()=>{
        if (componentState.markReadChatMessage && 
            componentState.markReadChatMessage.recipientRead === currentUser.userid && 
            componentState.patients && 
            componentState.markReadChatMessage.type === ProviderChatType.STICKY_NOTE
        ) {
            const patients = [...componentState.patients];
            const index = patients.findIndex(p=>p.patientid === componentState.markReadChatMessage.patientId);
            if (index >= 0){
                patients[index].stickyNotes.stickyNoteItems = patients[index].stickyNotes.stickyNoteItems.map(p=> {
                    if (p.conversationId === componentState.markReadChatMessage.id){
                        return {
                            ...p,
                            unreadCount: 0
                        }
                    }
                    return p;
                });
                patients[index].stickyNotes.totalUnreadCount = Math.max(0, patients[index].stickyNotes.totalUnreadCount - 1);
                handleIndividualChange(patients, "patients");
            }
        }
    }, [componentState.markReadChatMessage])
    useEffect(()=>{
        if (componentState.createdTopicReceived && 
            componentState.createdTopicReceived.facilityId === componentState.selectedFacilityOption && 
            componentState.patients && 
            componentState.createdTopicReceived.Topic?.createdBy !== currentUser.userid &&
            componentState.createdTopicReceived.Topic?.type === ProviderChatType.STICKY_NOTE &&
            !componentState.createdTopicReceived.Topic.recipientIds.includes(currentUser.userid)
        ) {
            const patients = [...componentState.patients];
            const index = patients.findIndex(p=>p.patientid === componentState.createdTopicReceived.patientId);
            if (index >= 0){
                if (!patients[index].stickyNotes.stickyNoteItems.some(p => p.conversationId === componentState.createdTopicReceived.Topic.conversationId)){
                    patients[index].stickyNotes.stickyNoteItems.push(componentState.createdTopicReceived.Topic);
                    patients[index].stickyNotes.totalUnreadCount++;
                    patients[index].stickyNotes.totalCount++;
                    handleIndividualChange(patients, "patients");
                }
            }
        }
    }, [componentState.createdTopicReceived])
    useEffect(()=>{
        if (componentState.updateTopicReceived &&
            componentState.patients &&
            componentState.updateTopicReceived.facilityId === componentState.selectedFacilityOption && 
            componentState.updateTopicReceived.Topic?.type === ProviderChatType.STICKY_NOTE
        ) {
            const patients = [...componentState.patients];
            const index = patients.findIndex(p=>p.patientid === componentState.updateTopicReceived.patientId);
            if (index >= 0){
                const topicIndex = patients[index].stickyNotes.stickyNoteItems.findIndex(p => p.conversationId === componentState.updateTopicReceived.Topic.conversationId);
                if (topicIndex >= 0){
                    patients[index].stickyNotes.stickyNoteItems[topicIndex] = componentState.updateTopicReceived.Topic;
                    handleIndividualChange(patients, "patients");
                }
            }
        }
    }, [componentState.updateTopicReceived])
    useEffect(() => {
        if (componentState.notificationDeletedReceived &&
            componentState.notificationDeletedReceived.facilityId === componentState.selectedFacilityOption && 
            componentState.notificationDeletedReceived.type === ProviderChatType.STICKY_NOTE &&
            componentState.patients
        ) {
            const patients = [...componentState.patients];
            const index = patients.findIndex(p=>p.patientid === componentState.notificationDeletedReceived.patientId);
            if (index >= 0){
                patients[index].stickyNotes.stickyNoteItems = patients[index].stickyNotes.stickyNoteItems.filter(p=>p.conversationId !== componentState.notificationDeletedReceived.id);
                if (patients[index].stickyNotes.totalUnreadCount > 0 && !componentState.notificationDeletedReceived.recipientIds.includes(currentUser.userid)){
                    patients[index].stickyNotes.totalUnreadCount--;                    
                }
                patients[index].stickyNotes.totalCount = Math.max(0, patients[index].stickyNotes.totalCount - 1);
                handleIndividualChange(patients, "patients");
            }
        }
    }, [componentState.notificationDeletedReceived])

    const clearFilter = () => {
        handleMultipleChange({
            selectedAppsFilter: [],
            selectedPhysiciansFilter: [],
            columnFilterValue: {
                ...componentState.columnFilterValue,
                lastseenbyphysician: [],
                lastseenbyapp: []
            }
        })

        sessionStorage.removeItem(SVN_PATIENT_LIST_LAST_SEEN_PHYSICIAN);
        sessionStorage.removeItem(SVN_PATIENT_LIST_LAST_SEEN_APP);
    }

    const onTagSelectChange = (selectedIds: string[]) => {
        const prevSelected = componentState.selectedTags;

        const allIds = getAllIds(componentState.tagsTree?.tree);

        if (selectedIds.length > prevSelected.length && selectedIds.includes(ALL_OPTION)) {
            // "All" checked -> select everything
            selectedIds = allIds;
        } else if (selectedIds.length < prevSelected.length && prevSelected.includes(ALL_OPTION) && !selectedIds.includes(ALL_OPTION)) {
            // "All" unchecked -> clear everything
            selectedIds = [];
        }

        // If "all" checked, but some not checked -> remove "all"
        if (selectedIds.includes(ALL_OPTION) && selectedIds.length > 1 && selectedIds.length !== allIds.length) {
            selectedIds = selectedIds.filter(id => id !== ALL_OPTION);
        }

        // If only "all" checked, others unchecked -> clear
        if (selectedIds.length === 1 && selectedIds[0] === ALL_OPTION) {
            selectedIds = [];
        }

        handleMultipleChange({
            selectedTags: selectedIds,
            selectedTagLabel: generateTagLabel(selectedIds, componentState.tagsTree),
        });

        sessionStorage.setItem(SVN_SELECTED_TAGS, selectedIds.join(','));
        clearFilter();
    };

    const onCareTypeSelectChange = (selectedIds: string[]) => {
        const previouslyHadAll = componentState.selectedCareTypes.includes(ALL_OPTION);
        const includesAll = selectedIds.includes(ALL_OPTION);
        const selectedTypes = selectedIds.filter(id => id !== ALL_OPTION);
        const areAllTypeSelected = CARE_TYPE_KEYS.every(key => selectedTypes.includes(key));

        const updateSelection = (next: string[]) => {
            handleMultipleChange({
                selectedCareTypes: next,
                selectedCareTypeLabel: generateCareTypeLabel(next, componentState.patients || [], componentState.selectedFilter),
            });

            sessionStorage.setItem(SVN_SELECTED_CARE_TYPES, next.join(','));
            clearFilter();
        };

        if (includesAll) {
            // checked "All" -> select everything
            if (!previouslyHadAll) return updateSelection([ALL_OPTION, ...CARE_TYPE_KEYS]);
            // Already had "All"
            if (!areAllTypeSelected) return updateSelection([...selectedTypes]); //  uncheck "All"
            return updateSelection([ALL_OPTION, ...CARE_TYPE_KEYS]); // recheck "All"
        }

        if (areAllTypeSelected) {
            // unchecked "All" -> clear; else select everything
            return updateSelection(previouslyHadAll ? [] : [ALL_OPTION, ...CARE_TYPE_KEYS]);
        }

        return updateSelection([...selectedTypes]);
    };

    const lastSeenFilter = (values: any[], onChange: (value: any) => void, type: 'Physician' | 'APP') => {
        if (type === 'Physician') {
            physicianFilterCallbackRef.current = onChange;
        } else {
            appFilterCallbackRef.current = onChange;
        }

        // @ts-ignore
        const unique = [...new Set(values.map(el => el === null ? t('patientlist.notseen') : `${el.providerfirstname} ${el.providerlastname}`))].sort();
        let _selected: string[] = [];

        const getCurrentSelected = () => {
            return (type === 'Physician') ? componentState.selectedPhysiciansFilter : componentState.selectedAppsFilter;
        };

        return (
            <CMultiSelect
                key={`${type}-${getCurrentSelected().join(',')}`}
                size="sm"
                optionsMaxHeight={377} // up to 10 items without scrolling
                cleaner={false}
                onChange={(selected: any) => {
                    if ((type === 'Physician') ? componentState.isLastSeenPhysicianFilterInitComplete : componentState.isLastSeenAPPFilterInitComplete) {
                        // next filtering - taking from onChange
                        _selected = selected.map((element: any) => element.value);
                        const storageVariableName = type === 'Physician' ? SVN_PATIENT_LIST_LAST_SEEN_PHYSICIAN : SVN_PATIENT_LIST_LAST_SEEN_APP;
                        sessionStorage.setItem(storageVariableName, _selected.join(','));

                        if (type === 'Physician') {
                            handleIndividualChange(_selected, 'selectedPhysiciansFilter');
                        } else {
                            handleIndividualChange(_selected, 'selectedAppsFilter');
                        }
                    } else {
                        // initial filtering - taking from session storage
                        handleIndividualChange(true, (type === 'Physician') ? 'isLastSeenPhysicianFilterInitComplete' : 'isLastSeenAPPFilterInitComplete');
                        _selected = getCurrentSelected();
                    }
                    onChange((item: any) => {
                        return Array.isArray(_selected) && _selected.length
                            ? ((item !== null && _selected.includes(`${item.providerfirstname} ${item.providerlastname}`.toLowerCase())) || (item === null && _selected.includes(t('patientlist.notseen').toLowerCase())))
                            : true;
                    });
                }}
                options={unique.map((element) => {
                    return {
                        value: element.toLowerCase(),
                        text: element,
                        selected: getCurrentSelected()?.includes(element.toLowerCase())
                    };
                })}
            />
        );
    };

    const columns: any[] = [
        { key: 'severity', label: t('patientlist.gridheader.labels.indicators'), _style: { width: '90px' }, filter: false },
        { key: 'patientname', label: t('patientlist.gridheader.labels.patientname'), _style: { mimWidth: '150px' } },
        { key: 'roomnumber', label: t('patientlist.gridheader.labels.roomnumber'), _style: { width: '80px' } },
        { key: 'tags', label: t('patientlist.gridheader.labels.tags'), _style: { width: '200px' }, filter: false, sorter: false },
        { key: 'caretype', label: t('patientlist.gridheader.labels.caretype'), _style: { width: '90px' }, filter: false },
        { key: 'admitdate', label: t('patientlist.gridheader.labels.admitdate'), _style: { width: '100px' }, filter: false },
        { key: 'lastdischarged', label: t('patientlist.gridheader.labels.lastDischarged'), _style: { width: '100px' }, filter: false },
        { key: 'pcpname', label: t('patientlist.gridheader.labels.pcpname'), filter: false },
        { key: 'lastseenbyme', label: <span style={{ cursor: 'pointer' }} onClick={() => ChangeSorting('lastseenbymedaystodos')}>{t('patientlist.gridheader.labels.lastseenbyme')}</span>, sorter: false, filter: false, _style: { width: '70px' } },
        { key: 'lastseenbymedaystodos', label: '', filter: false, sorter: true, _style: { width: '0px' } },
        { key: 'lastseenbyphysician', label: <span style={{ cursor: 'pointer' }} onClick={() => ChangeSorting('lastseenbyphysiciandaystodos')}>{t('patientlist.gridheader.labels.lastseenbyphysician')}</span>, sorter: false, _style: { width: '160px' }, filter: (values: any[], onChange: (value: any) => void) => lastSeenFilter(values, onChange, "Physician") },
        { key: 'lastseenbyphysiciandaystodos', label: '', filter: false, sorter: true, _style: { width: '0px' } },
        { key: 'lastseenbyapp', label: <span style={{ cursor: 'pointer' }} onClick={() => ChangeSorting('lastseenbyappdaystodos')}>{t('patientlist.gridheader.labels.lastseenbyapp')}</span>, sorter: false, _style: { width: '160px' }, filter: (values: any[], onChange: (value: any) => void) => lastSeenFilter(values, onChange, "APP") },
        { key: 'lastseenbyappdaystodos', label: '', filter: false, sorter: true, _style: { width: '0px' } },
        { key: 'stickyNotes', label: t('patientlist.gridheader.labels.stickynotes'), filter: false, sorter: false },
    ];

    const scopedColumns: any = {
        severity: (item: PatientInfo) => { return <td><PatientListIndicators item={item} claims={claims} globalInfo={globalInfo} selectedFacilityOption={componentState.selectedFacilityOption} /></td>; },
        roomnumber: (item: PatientInfo) => { return <td>{item.roomnumber}</td>; },
        patientname: (item: PatientInfo) => PatientNameCell(item),
        caretype: (item: PatientInfo) => <td>{CareTypeToggle(item.addmissionid, item.patientid)}</td>,
        tags: (item: PatientInfo) => {return <td><PatientTag className="size-styled-tag-in-table" key={item.patientid} consentStatusReferences={consentStatusRefs.current} patient={item} patientAcos={item.acoOrgs!} patientTags={item.patientTags} admission={{leaveEffectiveDate: item.leaveeffectivedate, returnFromLeaveDate: item.returnfromleavedate} as Admission} isPatientListView={true} /></td>},
        admitdate: (item: PatientInfo) => { return <td>{moment.utc(item.admitdate).local().format(dateFormat)}</td>; },
        lastdischarged: (item: PatientInfo) => { return <td>{item.lastdischarged ? moment.utc(item.lastdischarged).local().format(dateFormat) : null}</td>; },
        pcpname: (item: PatientInfo) => { return <td>{item.pcpname}</td>},
        lastseenbyme: (item: PatientInfo) => { return <td colSpan={2} className="patient-list-column-ellipsis">{item.lastseenbyme !== null ? <LastSeenDetails encounterDetails={item.lastseenbyme} item={item} /> : ""}</td>; },
        lastseenbymedaystodos: (_: PatientInfo) => { return <></>; },
        lastseenbyphysician: (item: PatientInfo) => { return <td colSpan={2} className="patient-list-column-ellipsis">{item.lastseenbyphysician !== null ? <LastSeenDetails label={formatProviderName(item.lastseenbyphysician)} encounterDetails={item.lastseenbyphysician} item={item} /> : ""}</td>; },
        lastseenbyphysiciandaystodos: (_: PatientInfo) => { return <></>; },
        lastseenbyapp: (item: PatientInfo) => { return <td colSpan={2}  className="patient-list-column-ellipsis">{item.lastseenbyapp !== null ? <LastSeenDetails label={formatProviderName(item.lastseenbyapp)} encounterDetails={item.lastseenbyapp} item={item} /> : ""}</td>; },
        lastseenbyappdaystodos: (_: PatientInfo) => { return <></>; },
        stickyNotes: (item: PatientInfo) => <td>{StickyNoteCell(item)}</td>,
    };
    if (canRemovePatientFromList && orgTypeId === OrgTypeRefId.PhysicianServices) {
        scopedColumns['notpatient'] = (item: PatientInfo) => NotPatientCheckbox(item.patientid, item.notcontractedpatient)
    }

    const handleFacilityChange = useCallback((value: string) => {
        sessionStorage.setItem(SVN_SELECTED_FACILITY, value);
        sessionStorage.removeItem(SVN_PATIENT_LIST_SELECTED_PATIENTS);
        handleMultipleChange({
            isLoaded: false,
            patients: [] as PatientInfo[],
            selectedFacilityOption: value,
            selectedPatients: [] as PatientInfo[]
        });
    }, [handleMultipleChange]);

    useEffect(() => {
        const handleStorageOrgId = () => {
            const orgId = sessionStorage.getItem("sorgid");
            if (orgId) {
                handleFacilityChange(orgId);
            }
        };
        window.addEventListener('storage', handleStorageOrgId);
        return () => {
            window.removeEventListener('storage', handleStorageOrgId);
        };
    }, [handleFacilityChange]);

    const setDefaultFilter = useCallback(async (orgTypeRefId) => {
        let defaultFilter = PatientListFilter.EntireFacilityCensus;
        if (orgTypeRefId === OrgTypeRefId.PhysicianServices) {
            defaultFilter = PatientListFilter.MyOrganization;
        }
        handleIndividualChange(defaultFilter, "selectedFilter");
    }, [orgTypeId, handleIndividualChange, orgService]);

    const PatientNameCell = (item: PatientInfo) => {
        return (
            <td
                className={item.notcontractedpatient || (componentState.notcontractPatient[item.patientid]
                    && (componentState.selectedFilter == PatientListFilter.MyOrganization
                        || componentState.selectedFilter == PatientListFilter.Stable
                        || componentState.selectedFilter == PatientListFilter.Critical
                        || componentState.selectedFilter == PatientListFilter.Urgent
                    )) ? "red-link" : "default-link"}
                onClick={() => {
                    !item.notcontractedpatient &&
                    RedirectToPatient(
                        item.patientid!,
                        organizationpair,
                        item.patientfirstname!,
                        item.patientlastname!,
                        claims,
                        globalInfo,
                        "chart",
                        "patient/Chart",
                        "PatientChart"
                    );
                }
                }
            >
                {formatPatientName(item)}
            </td>
        );
    };

    const CareTypeToggle = (admissionId: string, patientId: string) => (
        <div
            className="default-link"
            onClick={() => handleMultipleChange({
                selectedAdmissionId: admissionId,
                previewPatientId: patientId
            })}
        >
            {careTypeRefIdToLabelHashmap[componentState.patientCareTypes[admissionId]]}
        </div>
    )
    const RedirectToChat = (item: ChatItem, patientId: string) => {
        if (!hasAssignInboxFunction) return;
        RedirectToProviderChat(claims, globalInfo, null, null, item.id, item.type, patientId);
    }
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const handleMouseEnter = (item: PatientInfo) => {
        timeoutRef.current = setTimeout(() => fetchStickyNote(item), 200);
    };

    const handleMouseLeave = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    };
    const fetchStickyNote = async (item: PatientInfo) => {
        const notes = item.stickyNotes.stickyNoteItems ?? [];
        if (
            notes.length < numberStickyNoteShownInToolTip &&
            item.stickyNotes.totalCount >= numberStickyNoteShownInToolTip
        ) {
            try {
                const newStickyNotes = await providerChatService.getStickyNotesByPatient(
                    item.patientid!,
                    componentState.selectedFacilityOption!,
                    numberStickyNoteShownInToolTip
                );

                item.stickyNotes = newStickyNotes;

                if (componentState.patients) {
                    const patients = [...componentState.patients];
                    const index = patients.findIndex(
                        p => p.patientid === componentState.notificationDeletedReceived.patientId
                    );

                    if (index >= 0) {
                        patients[index] = { ...item };
                        handleIndividualChange(patients, "patients");
                    }
                }
            } catch (err) {
                console.error("Failed to load sticky notes", err);
            }
        }
    };
    
    const StickyNoteCell = (item: PatientInfo) => {
        return (
        <div style={{ 
            display: "flex", 
            alignItems: "flex-end", 
            height: "100%", 
            marginTop: 5
        }}>
            <OverflowToolTip title={StickyNoteCellToolTip(item)} onMouseEnter={() => handleMouseEnter(item)} onMouseLeave={handleMouseLeave} >
                <Badge 
                    badgeContent={item.stickyNotes.totalUnreadCount > 99 ? '99+' : item.stickyNotes.totalUnreadCount} 
                    color="error"
                    overlap="circular">
                    <EventNoteOutlinedIcon style={{height: 20, opacity: item.stickyNotes?.stickyNoteItems.length > 0 ? 1 : 0.5}}/>
                </Badge>
            </OverflowToolTip>
        </div>
        );
    }
    const numberStickyNoteShownInToolTip = 4;
    const StickyNoteCellToolTip = (item: PatientInfo) => {        
        const notes = item.stickyNotes.stickyNoteItems ?? [];        
        if (notes.length === 0) return "";
        const sortedNotes = [...notes].sort((a, b) =>
            new Date(b.lastestDateMessage).getTime() - new Date(a.lastestDateMessage).getTime()
        ).slice(0, numberStickyNoteShownInToolTip);
        return (
            <div style={{maxHeight: 210, overflowY: 'auto', overflowX: 'hidden'}}>
                {sortedNotes.map((note, index) => {
                    const contact = note.contacts?.[0];

                    const fullName = contact
                        ? `${contact.firstName} ${contact.lastName}${messagingHelper.getProviderSuffix(componentState.refSuffix, contact.suffix)}`
                        : "Unknown";
                    return (
                        <div
                            key={index}
                            style={{
                                borderBottom: index !== notes.length - 1 ? "1px solid #3f3f52" : "none",
                                cursor: 'pointer'
                            }}
                            onClick={()=> RedirectToChat(note, item.patientid)}
                        >
                            <CRow>
                                {note.unreadCount > 0 && <CCol xs="auto" style={{ paddingRight: 0, margin: 'auto' }}>
                                    <div style={{
                                        width: '8px',
                                        height: '8px',
                                        backgroundColor: '#FF0000',
                                        borderRadius: '50%',
                                        zIndex: 1,
                                    }} />
                                </CCol>}
                                <CCol>
                                    <div style={{ color: "white", fontWeight: 600 }}>
                                        {fullName}
                                    </div>
                                </CCol>

                                <CCol xs="auto">
                                    <div style={{ color: "#b0b0c2", fontSize: 12 }}>
                                        {moment
                                            .utc(note.lastestDateMessage)
                                            .local()
                                            .format(`${dateFormat} ${timeFormat}`)}
                                    </div>
                                </CCol>
                            </CRow>
                            <CRow>
                                <CCol>
                                    <div
                                        style={{
                                            marginTop: 4,
                                            color: "#d0d0dd",
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            maxWidth: 250,
                                        }}
                                    >
                                        {note.title}
                                    </div>
                                </CCol>
                            </CRow>
                            {index !== sortedNotes.length - 1 && (
                                <div
                                    style={{
                                        height: 1,
                                        backgroundColor: "#b0b0c2",
                                        marginTop: 5,
                                        marginBottom: 5
                                    }}
                                ></div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };


    const setNotContractPatient = (patientid: string) => {
        let contractedPatients = { ...componentState.notcontractPatient };
        contractedPatients[patientid] = !contractedPatients[patientid];
        const copySet = new Set(componentState.patientsWithProviderStatusChanged);
        if (copySet.has(patientid)) {
            copySet.delete(patientid);
        } else {
            copySet.add(patientid);
        }
        // set storage
        sessionStorage.setItem(SVN_PATIENT_LIST_OTHER_SELECTED, Object.entries(contractedPatients).filter(pair => !!pair[1]).map(pair => pair[0]).join(','));
        handleMultipleChange({
            patientsWithProviderStatusChanged: copySet,
            notcontractPatient: contractedPatients
        });
    };

    const NotPatientCheckbox = (patientid: string, notcontractedpatient: boolean | null) => {
        return (
            <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                {
                    ((componentState.selectedFilter === PatientListFilter.EntireFacilityCensus && notcontractedpatient)
                        || (componentState.selectedFilter !== PatientListFilter.EntireFacilityCensus))
                    && (
                        <CFormCheck
                            disabled={!hasNotContractPatient}
                            checked={componentState.selectedFilter === PatientListFilter.EntireFacilityCensus
                                ? !componentState.notcontractPatient[patientid]
                                : componentState.notcontractPatient[patientid]
                            }
                            onChange={() => { setNotContractPatient(patientid); }}
                        />
                    )
                }
            </td>
        );
    };

    useEffect(() =>  {
        const fetchPracticeTypes = async () => {
            if(!currentUser.orgid || componentState.selectedFacilityOption === "") return;

            const practiceTypes = await orgService.GetOrganizationsPracticeTypesByOrganization(currentUser.orgid, false) ?? [];
            if(canClearPatientFromConsultsList && practiceTypes.length > 0){
                fetchOrganizationPracticeTypes(practiceTypes);
            }
            handleIndividualChange(practiceTypes, 'practiceTypes');
        }
        fetchPracticeTypes();
    }, [
        currentUser,
        componentState.selectedFacilityOption,
    ]);

    useEffect(() => {
        if (!componentState.patients || componentState.patients.length === 0) return;

        if (!componentState.isLastSeenPhysicianFilterInitComplete && selectedPhysiciansFilterStorageValue && physicianFilterCallbackRef.current) {
            const filterFunction = (item: any) => {
                return Array.isArray(componentState.selectedPhysiciansFilter) && componentState.selectedPhysiciansFilter.length
                    ? ((item !== null && componentState.selectedPhysiciansFilter.includes(`${item.providerfirstname} ${item.providerlastname}`.toLowerCase())) ||
                        (item === null && componentState.selectedPhysiciansFilter.includes(t('patientlist.notseen')
                        .toLowerCase())))
                    : true;
            };

            physicianFilterCallbackRef.current(filterFunction);
            handleIndividualChange(true, 'isLastSeenPhysicianFilterInitComplete');
        }

        if (!componentState.isLastSeenAPPFilterInitComplete && selectedAppsFilterStorageValue && appFilterCallbackRef.current) {
            setTimeout(() => {
                const filterFunction = (item: any) => {
                    return Array.isArray(componentState.selectedAppsFilter) && componentState.selectedAppsFilter.length
                        ? ((item !== null && componentState.selectedAppsFilter.includes(`${item.providerfirstname} ${item.providerlastname}`.toLowerCase())) ||
                            (item === null && componentState.selectedAppsFilter.includes(t('patientlist.notseen')
                            .toLowerCase())))
                        : true;
                };

                appFilterCallbackRef.current!(filterFunction);
                handleIndividualChange(true, 'isLastSeenAPPFilterInitComplete');
            }, 5);
        }
    }, [componentState.patients]);

    const fetchOrganizationPracticeTypes = useCallback(async (practiceTypes: OrganizationReference[]) => {
        const contractedPracticeTypeOptions = practiceTypes.map(x => ({
            key: `${x.orgid}_${x.refid}`,
            value: x.refvalue,
        })) as KeyValuePair[];

        const consultOptions = [
            ...contractedPracticeTypeOptions,
        ];
        handleIndividualChange(consultOptions, 'consultOptions');
    }, [])


    const initCareTypesTree = () => {
        const careTypesTree = buildCareTypesTree(componentState.patients || [], componentState.selectedFilter);
        const selectedCareTypeLabel = generateCareTypeLabel(componentState.selectedCareTypes, componentState.patients || [], componentState.selectedFilter);

        const storedTypes = sessionStorage.getItem(SVN_SELECTED_CARE_TYPES);
        if (!storedTypes || storedTypes.trim().length === 0) {
            const allSelection = [ALL_OPTION, ...CARE_TYPE_KEYS];
            handleMultipleChange({
                careTypesTree,
                selectedCareTypeLabel: generateCareTypeLabel(allSelection, componentState.patients || [], componentState.selectedFilter),
                selectedCareTypes: allSelection
            });
            sessionStorage.setItem(SVN_SELECTED_CARE_TYPES, allSelection.join(','));
            return;
        }

        handleMultipleChange({
            careTypesTree,
            selectedCareTypeLabel
        });
    }

    const initTagsTree = async () => {
        handleIndividualChange(true, 'loadingTagsData');
        const tagsTree = await buildTagsTree(currentUser);
        const selectedTagLabel = generateTagLabel(componentState.selectedTags, tagsTree);

        const storedTypes = sessionStorage.getItem(SVN_SELECTED_TAGS);
        if (!storedTypes || storedTypes.trim().length === 0) {
            const allIds = getAllIds(tagsTree.tree);
            handleMultipleChange({
                tagsTree,
                selectedTagLabel: generateTagLabel(allIds, tagsTree),
                selectedTags: allIds
            });
            sessionStorage.setItem(SVN_SELECTED_TAGS, allIds.join(','));
            handleIndividualChange(false, 'loadingTagsData');
            return;
        }

        handleMultipleChange({
            tagsTree,
            selectedTagLabel
        });
        handleIndividualChange(false, 'loadingTagsData');
    };

    const initConsentStatusReferences = useCallback(async () => {
        consentStatusRefs.current = await getConsentStatusReferences();
    }, []);

    useEffect(() => {
        const fetchCareTypes = async () => {
            const careTypes = await GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.CARETYPE);
            handleIndividualChange(careTypes, "careTypes");
        };

        fetchCareTypes();
        initCareTypesTree();
        initTagsTree();
        initConsentStatusReferences();

        const facilityOptions: SelectOption[] = [];
        if (connectedUser.organizationpairs) {
            connectedUser.organizationpairs.forEach((org: KeyValuePair) => facilityOptions.push({ label: org.value, value: org.key }));
        }
        facilityOptions.sort(sortSelectOption());

        const selectedFacilityPrivate = sessionStorage.getItem(SVN_SELECTED_FACILITY);
        const selectedFacilityGlobal = sessionStorage.getItem("sorgid");

        handleMultipleChange({
            facilityOptions: facilityOptions,
            selectedFacilityOption: selectedFacilityPrivate || selectedFacilityGlobal || facilityOptions[0].value!,
        });

        getOrgTypeRefId();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [connectedUser]);

    useEffect(() => {
        if (componentState.isLoaded) {
            initCareTypesTree()
        }
        return () => {
            if(!globalInfo?.isTabOpen(patientListItemId)) {
                sessionStorage.removeItem(SVN_SELECTED_CARE_TYPES);
                sessionStorage.removeItem(SVN_SELECTED_TAGS);
                sessionStorage.removeItem(SVN_SELECTED_FACILITY);
                sessionStorage.removeItem(SVN_FILTER_OPTION);
                sessionStorage.removeItem(SVN_PATIENT_LIST_SORTING_COLUMN);
                sessionStorage.removeItem(SVN_PATIENT_LIST_SORTING_DIRECTION);
                sessionStorage.removeItem(SVN_PATIENT_LIST_ROOM_INPUT);
                sessionStorage.removeItem(SVN_PATIENT_LIST_PATIENT_NAME_INPUT);
                sessionStorage.removeItem(SVN_PATIENT_LIST_LAST_SEEN_PHYSICIAN);
                sessionStorage.removeItem(SVN_PATIENT_LIST_LAST_SEEN_APP);
                sessionStorage.removeItem(SVN_PATIENT_LIST_SELECTED_PATIENTS);
            }
        };
    }, [componentState.patients, componentState.isLoaded, componentState.selectedFilter]);

    useEffect(() => {
        if (sessionStorage.getItem(SVN_PATIENT_LIST_RELOAD_FLAG) === 'true') {
            handleMultipleChange({
                isLoaded: false,
                selectedFilter: sessionStorage.getItem(SVN_FILTER_OPTION)!,
                selectedCareTypes: (() => {
                    let selectedTypes: string[] = [];
                    const storedTypes = sessionStorage.getItem(SVN_SELECTED_CARE_TYPES);
                    if (storedTypes) {
                        selectedTypes = storedTypes.split(',');
                    }
                    return selectedTypes;
                })()
            })
            sessionStorage.removeItem(SVN_PATIENT_LIST_RELOAD_FLAG);
        }
    }, [patientListReloadFlag]);

    const fetchAdmittedPatientsData = useCallback(async () => {
        if (!(componentState.selectedFilter && componentState.selectedFacilityOption)) return;
        const admittedPatients = await admissionService.GetAdmittedPatients({
            orgid: componentState.selectedFacilityOption,
            filteroption: componentState.selectedFilter,
            userTimeZone: userTimeZone
        }, componentState.ignoreCache);

        let contractedPatient: Record<string, boolean> = {};
        let patientCareTypes: Record<string, string> = {};

        const selectedPatientsFromStorage = selectedPatientsStorageValue ? selectedPatientsStorageValue.split(',') : [];
        const selectedOtherProviderFromStorage = selectedOtherProviderStorageValue ? selectedOtherProviderStorageValue.split(',') : [];

        if (admittedPatients) {
            admittedPatients.forEach((element) => {
                contractedPatient[element.patientid] = Boolean(element.notcontractedpatient || selectedOtherProviderFromStorage.includes(element.patientid));
                patientCareTypes[element.addmissionid] = careTypeHashmap[element.caretype];
            });
        }
        let patientsStatusChanged = new Set<string>();
        for (const [key, value] of Object.entries(contractedPatient)) {
            if (value === true && componentState.selectedFilter !== PatientListFilter.EntireFacilityCensus) {
                patientsStatusChanged.add(key);
            }
        }
        handleMultipleChange({
            patients: admittedPatients?.map((patient: PatientInfo): PatientTableData => {
                return selectedPatientsFromStorage.includes(patient.patientid)
                    ? { ...patient, _selected: true }
                    : patient;
            }),
            isLoaded: true,
            notcontractPatient: contractedPatient,
            patientsWithProviderStatusChanged: patientsStatusChanged,
            patientCareTypes: patientCareTypes,
            ignoreCache: false
        });
    }, [
        componentState.isLoaded,
        componentState.selectedFacilityOption,
        componentState.selectedFilter,
        handleMultipleChange
    ]);

    const getOrgTypeRefId = async () => {
        if (orgTypeId === null) {
            const organization = await orgService.GetOrganizationById(connectedUser.orgid);
            if (organization.taxonomyCodeValues) {
                handleIndividualChange(new Set(organization.taxonomyCodeValues), "employedAtTaxonomyCodeValues")
            }
            setOrgTypeId(organization.typeid);
            if (!componentState.selectedFilter) {
                await setDefaultFilter(organization.typeid);
            }
        }
    };

    useEffect(() => {
        const handleSavingState = async () => {
            if (componentState.isSaving) {
                if (!document.getElementById("overlay")) {
                    const div = document.createElement("div");
                    div.className += "overlay";
                    div.id = "overlay";
                    document.body.appendChild(div);
                }
            } else {
                const overlayDiv = document.getElementById("overlay");
                if (overlayDiv) {
                    document.body.removeChild(overlayDiv);
                }

                if (!componentState.isLoaded) {
                    fetchAdmittedPatientsData();
                }
            }
        };

        handleSavingState();
    }, [componentState.isSaving, fetchAdmittedPatientsData]);

    const organizationpair: KeyValuePair = {
        key: componentState.selectedFacilityOption,
        value: componentState.facilityOptions?.filter(v => v.value === componentState.selectedFacilityOption)[0].label!
    };

    const LastSeenDetails = (props: { label?: string, encounterDetails: EncounterDetails, item: PatientInfo; }) => {

        const handleClick = async () => {
            if (props.encounterDetails.signed) {
                handleMultipleChange({
                    previewEncounterId: props.encounterDetails.encounterid,
                    previewPatientId: props.item.patientid,
                });
            } else {
                RedirectToNote(
                    claims,
                    props.encounterDetails.encounterid,
                    props.encounterDetails.encountertyperefid.toString(),
                    props.item.patientfirstname,
                    props.item.patientlastname,
                    props.item.patientid,
                    globalInfo
                );
            }
        };
        return <CTooltip content={<span>
            {props.label && <>{t('progressnote.labels.provider')}: <b>{props.label}</b><br /></>}
            {t('progressnote.labels.dos')}: <b>{moment(props.encounterDetails.dos).format(dateFormat)}</b>
            <br />
            {t('progressnote.labels.encountertype')}: <b>{props.encounterDetails.encountertype}</b>
        </span>} placement="bottom">
            <span onClick={!props.item.notcontractedpatient ? handleClick : undefined}>
                <CIcon
                    className="me-1"
                    size="sm"
                    icon={(props.encounterDetails.signed) ? cisCheckCircle : cilCheckCircle}
                    style={{ color: props.encounterDetails.encounterstatusrefid?.toString() == configData.ENCOUNTERS.ENCOUNTERSTATUSID_COPIED ? "#00a2e8" : "#33d9b3", cursor: "pointer" }}
                />
                <span className="default-link">
                    {getLastSeenDays(calcDaysToDos(props.encounterDetails.dos))}{props.label ? ` / ${props.label}` : ""}
                </span>
            </span>
        </CTooltip>;
    };

    const getFilterData = (): PatientInfo[] => {
        if (componentState.patients && componentState.patients.length > 0) {
            let filteredData: PatientInfo[] = componentState.patients;
            let filterConditions: FilterCondition<PatientInfo>[] = [];

            if (componentState.selectedCareTypes.length > 0 && !componentState.selectedCareTypes.includes(ALL_OPTION)) {
                componentState.selectedCareTypes.forEach(careType => {
                    filterConditions.push({ property: 'caretype', value: careType });
                });
                filteredData = filteredData.filter(buildFilterPredicate<PatientInfo>(filterConditions))
            }

            if (componentState.selectedTags.length > 0 && !componentState.selectedTags.includes(ALL_OPTION)) {
                filteredData = filteredData.filter(patient => {
                    return componentState.selectedTags.some(tag => {
                        const [tagType, tagValue] = tag.split(':');
                        switch(tagType) {
                            case 'hospice':
                                return patient.insurancehospice;
                            case 'onleave':
                                const admission = {leaveEffectiveDate: patient.leaveeffectivedate, returnFromLeaveDate: patient.returnfromleavedate} as Admission;
                                return checkLeave(admission);
                            case 'ccm':
                                if (tagValue === undefined) {
                                    return true;
                                }
                                if(tagValue === configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED.toString()) {
                                    return !patient.ccmConsentStatusRefId || patient.ccmConsentStatusRefId === configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED;
                                }
                                return patient.ccmConsentStatusRefId?.toString() === tagValue;
                            case 'aco':
                            case 'hqn':
                                return patient.acoOrgs?.some(o => o.acoId === tagValue);
                            case 'tag':
                                return patient.patientTags?.some(t => t.tagId === tagValue);
                            default:
                                return true;
                        }
                    });
                });
            }
            return applyPatientFilter(componentState.selectedFilter, filteredData);
        }
        return [] as PatientInfo[];
    };

    const handleFilterOptionChange = (value: string) => {
        sessionStorage.setItem(SVN_FILTER_OPTION, value);
        sessionStorage.removeItem(SVN_PATIENT_LIST_SELECTED_PATIENTS);
        handleMultipleChange({
            isLoaded: false,
            patients: [] as PatientInfo[],
            selectedFilter: value,
            selectedPatients: [] as PatientInfo[]
        });
    };

    const onSorterChange = (value: SorterValue) => {
        let sortColumn = value.column;
        let sortDirection = value.state === 0 ? undefined : value.state as "asc" | "desc";
        handleMultipleChange({
            sortingColumn: sortColumn,
            sortingDirection: sortDirection
        });
        sortColumn
            ? sessionStorage.setItem(SVN_PATIENT_LIST_SORTING_COLUMN, sortColumn)
            : sessionStorage.removeItem(SVN_PATIENT_LIST_SORTING_COLUMN);
        sortDirection
            ? sessionStorage.setItem(SVN_PATIENT_LIST_SORTING_DIRECTION, sortDirection)
            : sessionStorage.removeItem(SVN_PATIENT_LIST_SORTING_DIRECTION);
    };

    interface SecuredOptionProps {
        functionId: string;
        translationName: string;
        filterValue?: string;
    }

    interface TaxonomySecuredOptionProps extends SecuredOptionProps {
        taxonomyCodeType: keyof typeof configData.TAXONOMY_CODES;
    }

    const PracticeTypeOptions = () => {
        return (
            <>
            {componentState.practiceTypes.map(x => (
                <option value={`${x.orgid}_${x.refid}`}>{`${x.refvalue}`}</option>
            ))
            }
            </>
        );
    }

    const TaxonomySecuredOption = ({taxonomyCodeType, functionId, translationName, filterValue}: TaxonomySecuredOptionProps) => {
        return componentState.employedAtTaxonomyCodeValues.has(configData.TAXONOMY_CODES[taxonomyCodeType]) ?
        <SecuredOption functionId={functionId} translationName={translationName} filterValue={filterValue} /> :
        null
    }

    const SecuredOption = ({functionId, translationName, filterValue}: SecuredOptionProps) => {
        return (HasUserPermission(functionId, globalInfo?.Permissions))
            ? <option value={filterValue ?? functionId}>{t(`home.cards.${translationName}`)}</option>
            : null;
    };

    const ChangeSorting = (columnName: "lastseenbymedaystodos" | "lastseenbyphysiciandaystodos" | "lastseenbyappdaystodos") => {
        let sortingDirection = "asc" as "asc" | "desc" | undefined;
        if (columnName === componentState.sortingColumn) {
            switch (componentState.sortingDirection) {
                case "asc": sortingDirection = "desc"; break;
                case "desc": sortingDirection = undefined; break;
                default: sortingDirection = "asc"; break;
            }
        }
        handleMultipleChange({
            sortingColumn: columnName,
            sortingDirection: sortingDirection
        });
        sessionStorage.setItem(SVN_PATIENT_LIST_SORTING_COLUMN, columnName);
        sortingDirection
            ? sessionStorage.setItem(SVN_PATIENT_LIST_SORTING_DIRECTION, sortingDirection)
            : sessionStorage.removeItem(SVN_PATIENT_LIST_SORTING_DIRECTION);
    };
      
    const handleClose = async () => {
        await fetchAdmittedPatientsData();
        handleIndividualChange(false, "modalVisible");
    };

    const handleAdmissionClose = () => handleMultipleChange({
        selectedAdmissionId: "",
        previewPatientId: undefined
    })

    const toggleMoveToMyOrg = async () => {
        handleIndividualChange(true, "isSaving");
        let notContractedPatient = true;
        if (componentState.selectedFilter === PatientListFilter.EntireFacilityCensus) {
            notContractedPatient = false;
        }

        const result = await personService.postNotContractedPatients(componentState.selectedPatients.map(x => x.patientid), notContractedPatient);
        if (!result) {
            globalInfo?.setSeverityType(Severity.Error);
            globalInfo?.setNotificationMessage(t('patientlist.notifications.saveNotcontractedpatientfail'));
            handleMultipleChange({
                isSaving: false,
                modalVisible: false,
            });
            return;
        }
        else {
            handleMultipleChange({
                isLoaded: false,
                patientsWithProviderStatusChanged: new Set(),
                ignoreCache: true
            });
        }
        globalInfo?.setSeverityType(Severity.Success);
        globalInfo?.setNotificationMessage(t('patientlist.notifications.savenotcontractedpatientsuccess'));
        handleMultipleChange({
            isSaving: false,
            modalVisible: false
        });
    };

    const onColumnFilterChange = useCallback((value) => {
        handleIndividualChange(value, "columnFilterValue");
        if (Object.hasOwn(value, 'roomnumber'))
            sessionStorage.setItem(SVN_PATIENT_LIST_ROOM_INPUT, value.roomnumber);
        if (Object.hasOwn(value, 'patientname'))
            sessionStorage.setItem(SVN_PATIENT_LIST_PATIENT_NAME_INPUT, value.patientname);
    }, [handleIndividualChange]);

    const onSelectPatientHandler = useCallback((items) => {
        const contractedPatientIds = Object.keys(componentState.notcontractPatient).filter(key => !componentState.notcontractPatient[key]);
        const isPatientsInMyOrgSelected = (items as PatientInfo[]).some(item => contractedPatientIds.includes(item.patientid));

        handleMultipleChange({
            selectedPatients: items as PatientInfo[],
            isPatientsInMyOrgSelected: isPatientsInMyOrgSelected
        });

        handleIndividualChange(items as PatientInfo[], "selectedPatients");
        if (componentState.isLoaded) {
            // setItems after fetching has been done only
            sessionStorage.setItem(SVN_PATIENT_LIST_SELECTED_PATIENTS, items.map((item: PatientInfo) => item.patientid).join(','));
            if (componentState.selectedFacilityOption !== '') {
                sessionStorage.setItem(SVN_ROUNDING_SELECTED_FACILITY, componentState.selectedFacilityOption);
            }
        }
    }, [handleMultipleChange, componentState.isLoaded, componentState.notcontractPatient]);

    function handleConsultationOperationResult(identityResult: IdentityResult) {
        if (identityResult.succeeded) {
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('patientlist.notifications.addedtoconsultwithsuccess'));
        } else {
            if (identityResult.errors.length == componentState.selectedPatients.length) {
                globalInfo?.setSeverityType(Severity.Error)
                globalInfo?.setNotificationMessage(t('patientlist.notifications.consultpatientexist'));
            } else {
                globalInfo?.setSeverityType(Severity.Warning)
                globalInfo?.setNotificationMessage(t('patientlist.notifications.paritallyaddedtoconsultwithsuccess')
                .replace('#value', `${componentState.selectedPatients.length - identityResult.errors.length}`));
            }
        }
        handleIndividualChange(false, "isLoaded")
    }

    const onAddToConsultClick = async (value: KeyValuePair) => {
        const model: AddToListModel = {
            code: parseInt(value.key.split('_')[1]),
            consultationOrgId: value.key.split('_')[0],
            patientIds: componentState.selectedPatients.map(person => person.patientid)
        }
        const identityResult: IdentityResult = await patientListService.AddToConsultList(model);
        handleConsultationOperationResult(identityResult);
    }

    const onRemoveFromConsultClick = async (key: string) => {
        const patientIds = componentState.selectedPatients.map(person => person.patientid);
        const [consultationOrgId, referenceId] = componentState.selectedFilter.split('_');
        const model: AddToListModel = {
            code: parseInt(referenceId),
            consultationOrgId,//: key.split('_')[0],
            patientIds,
        }
        const identityResult: IdentityResult = await patientListService.RemovePatientsFromList(model);
        handleConsultationOperationResult(identityResult);
        return identityResult;
    }

    useEffect(() => {
        const writeLog = async () => {
            const orgId = sessionStorage.getItem("sorgid");
            if (!orgId) return;
            await writeAuditLog({
                userId: connectedUser.userid,
                userEmail: connectedUser.email,
                facilityId: orgId,
                screen: LogScreen.PatientList
            });
        };
        writeLog();
    }, []);

    const isOldConsultFilterSelected = useMemo(() => componentState.selectedFilter === PatientListFilter.CardiologyConsult
    || componentState.selectedFilter === PatientListFilter.NephrologyConsult
    || componentState.selectedFilter === PatientListFilter.WoundCareConsult
    || componentState.selectedFilter === PatientListFilter.PsychConsult,
    [componentState.consultOptions, componentState.selectedFilter]
);
    const isConsultFilterSelected = useMemo(() => componentState.consultOptions.find(x => x.key === componentState.selectedFilter) != null, [componentState.consultOptions, componentState.selectedFilter]);

    const showAddToConsultButton = useMemo(() => {
        // Appears in the My Organization and Entire Facility Census list filter and allows the user to add the patient to a consult list
        // if the users Employed at organization has a consult practice type (anything other than Primary Care)
        const result = componentState.consultOptions.length > 0
        && (componentState.selectedFilter as PatientListFilter === PatientListFilter.MyOrganization
            || componentState.selectedFilter as PatientListFilter === PatientListFilter.EntireFacilityCensus
        );
        return result;
    }, [componentState.consultOptions, componentState.selectedFilter]);
    const showAddToMyOrgButton = useMemo(() => canRemovePatientFromList
        && orgTypeId === OrgTypeRefId.PhysicianServices
        && componentState.selectedFilter === PatientListFilter.EntireFacilityCensus,
        [componentState.selectedFilter, orgTypeId, canRemovePatientFromList]);
    const showRemoveFromMyOrgButton = useMemo(() => canRemovePatientFromList
        && orgTypeId === OrgTypeRefId.PhysicianServices
        && componentState.selectedFilter === PatientListFilter.MyOrganization,
        [componentState.selectedFilter, orgTypeId, canRemovePatientFromList]);
    const removeFromConsultButtonLabel = useMemo(() => {
        const consultOption = componentState.consultOptions.find(x => x.key === componentState.selectedFilter);
        return consultOption?.value ?
            `${t('patientlist.buttons.removefrom')} ${consultOption.value}` :
            t('patientlist.buttons.removefromconsult');
    }, [componentState.selectedFilter, componentState.consultOptions]);

    const showRemoveFromConsultOld = useMemo(() => canClearPatientFromConsultsList
    && isOldConsultFilterSelected, [
        componentState.selectedFilter,
        isConsultFilterSelected,
        canClearPatientFromConsultsList,
    ]);
    const showRemoveFromConsult = useMemo(() => !showAddToConsultButton
    && canClearPatientFromConsultsList
    && isConsultFilterSelected,
    [
        componentState.selectedFilter,
        isConsultFilterSelected,
        canClearPatientFromConsultsList,
        showRemoveFromConsultOld,
    ]);

    const handleExportPatientList = () => {
        const filteredPatients = getFilterData();
        const facilityName = componentState.facilityOptions?.filter(v => v.value === componentState.selectedFacilityOption)[0].label!
        const csvData = filteredPatients.sort((a, b) => b.severity - a.severity).map(patient => {
            const lastSeenByMe = patient.lastseenbyme ? `${getLastSeenDays(calcDaysToDos(patient.lastseenbyme?.dos as Date))}` : "";
            const lastSeenbyPhysician = patient.lastseenbyphysician ? `${getLastSeenDays(calcDaysToDos(patient.lastseenbyphysician?.dos as Date))} / ${formatProviderName(patient.lastseenbyphysician)}` : "";
            const lastSeenByApp = patient.lastseenbyapp ? `${getLastSeenDays(calcDaysToDos(patient.lastseenbyapp?.dos as Date))} / ${formatProviderName(patient.lastseenbyapp)}` : "";
            const admitDate = patient.admitdate ?  moment.utc(patient.admitdate).local().format(dateFormat) : ""
            const lastDischarge = patient.lastdischarged ? moment.utc(patient.lastdischarged).local().format(dateFormat) : "";
            const patientTagName = buildPatientTags({
                patient: patient,
                admission: {
                    leaveEffectiveDate: patient.leaveeffectivedate, 
                    returnFromLeaveDate: patient.returnfromleavedate
                } as Admission,
                patientAcos: patient.acoOrgs!,
                patientTags: patient.patientTags!,
                consentReference: consentStatusRefs.current.filter(x => x.id === patient.ccmConsentStatusRefId)[0]
            }).map(x => x.name).join(', ');

            return `"${patient.patientname}",${facilityName},${patient.roomnumber ?? ""},"${patientTagName}",${patient.caretype},${admitDate},${lastDischarge},${patient.pcpname},"${lastSeenByMe}","${lastSeenbyPhysician}","${lastSeenByApp}"`
        });

        const csvHeader = "Patient Name,Facility Name,Room #,Tags,Care Type,Admit Date,Last Dc,PCP,Last / Me,Last / Physician,Last / APP\n"
        const csvContent = csvHeader + csvData.join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const fileName = `patient-list_${moment().format('YYYYMMDD')}.csv`;
        saveAs(blob, fileName);
    };

    return (
        <CCard className="patient-list-container min-vh-100-calc tab-container-height">
            <CCardBody className="app-card-body" style={{ margin: "1rem" }}>
                <CRow>
                    <CCol md={12} className="d-flex justify-content-between align-items-center">
                        <Box display={"flex"} gap={"5px"} alignSelf={"end"}>
                            {
                                canCreateAppointment ?
                                    <>
                                        <SecondaryIconButton
                                            disabled={componentState.selectedFilter as PatientListFilter === PatientListFilter.Discharged || componentState.selectedPatients.length === 0}
                                            tooltipContent={t('patient.patientcard.header.newappointment')}
                                            icon={renderAddIcon()}
                                            callback={() => { handleIndividualChange(true, 'createAppointmentVisible') }}
                                        />
                                    </>
                                    : null
                            }
                            {(showRemoveFromConsultOld) &&
                                <>
                                    <SecondaryIconButton disabled={componentState.selectedFilter as PatientListFilter === PatientListFilter.Discharged || componentState.selectedPatients.length === 0}
                                        tooltipContent={t('patientlist.buttons.removefromlist')}
                                        icon={renderHorizontalRuleIcon()}
                                        callback={() => { handleIndividualChange(true, 'clearPatientsConfirmationModalVisible') }}
                                    />
                                    <DeleteModal deleteFunction={patientListService.ClearPatientsFromList}
                                        callback={async () => { handleIndividualChange(false, "isLoaded") }}
                                        functionId={componentState.selectedFilter}
                                        deleteText={t('patientlist.modals.confirmation.deletefromlisttext')}
                                        deleteTitle={t('patientlist.modals.confirmation.deletefromlisttitle')}
                                        notificationMessage={t('patientlist.modals.confirmation.deletefromlistconfirmation')}
                                        handleVisible={(bool: boolean) => handleIndividualChange(bool, "clearPatientsConfirmationModalVisible")}
                                        visible={componentState.clearPatientsConfirmationModalVisible}
                                        itemToDelete={componentState.selectedPatients.map(person => person.patientid)}
                                    />
                                </>
                            }
                            {/* {(canClearPatientFromConsultsList && isConsultFilterSelected) && */}
                            {(showRemoveFromConsult) &&
                                <>
                                    <SecondaryIconButton disabled={componentState.selectedPatients.length === 0}
                                        tooltipContent={removeFromConsultButtonLabel}
                                        icon={renderHorizontalRuleIcon()}
                                        callback={() => { handleIndividualChange(true, 'clearPatientsConfirmationModalVisible') }}
                                    />
                                    <DeleteModal
                                        deleteFunction={onRemoveFromConsultClick}
                                        callback={async () => { handleIndividualChange(false, "isLoaded") }}
                                        deleteText={t('patientlist.modals.confirmation.deletefromlisttext')}
                                        deleteTitle={t('patientlist.modals.confirmation.deletefromlisttitle')}
                                        notificationMessage={t('patientlist.modals.confirmation.deletefromlistconfirmation')}
                                        handleVisible={(bool: boolean) => handleIndividualChange(bool, "clearPatientsConfirmationModalVisible")}
                                        visible={componentState.clearPatientsConfirmationModalVisible}
                                        itemToDelete={componentState.selectedPatients.map(person => person.patientid)}
                                    />
                                </>
                            }
                            {showAddToConsultButton &&
                                <MenuSecondaryButton
                                    id={"append-to-list"}
                                    disabled={componentState.selectedFilter as PatientListFilter === PatientListFilter.Discharged || componentState.selectedPatients.length === 0}
                                    tooltipContent={t('patient.patientcard.header.addtoconsult')}
                                    callback={onAddToConsultClick}
                                    items={componentState.consultOptions}
                                    icon={renderAddIcon()}
                                />
                            }
                            {showAddToMyOrgButton &&
                                <SecondaryIconButton
                                    disabled={componentState.selectedPatients.length === 0
                                        || (componentState.selectedFilter === PatientListFilter.EntireFacilityCensus && componentState.isPatientsInMyOrgSelected)}
                                    tooltipContent={t('patient.patientcard.header.movetomyorg')}
                                    icon={renderHorizontalRuleIcon()}
                                    callback={() => { handleIndividualChange(true, "modalVisible") }}
                                />
                            }
                            {showRemoveFromMyOrgButton &&
                                <SecondaryIconButton
                                    disabled={componentState.selectedPatients.length === 0
                                        || (componentState.selectedFilter === PatientListFilter.EntireFacilityCensus && componentState.isPatientsInMyOrgSelected)}
                                    tooltipContent={t('patient.patientcard.header.removefrommyorg')}
                                    icon={renderHorizontalRuleIcon()}
                                    callback={() => { handleIndividualChange(true, "modalVisible") }}
                                />
                            }
                        </Box>
                        <Box display={"flex"} gap={1}>
                            <div className="form-group">
                                <label className="form-label mb-1">{t('patientlist.filters.facility')}</label>
                                <CFormSelect
                                    style={{ width: '220px' }}
                                    onChange={e => handleFacilityChange(e.target.value)}
                                    value={componentState.selectedFacilityOption}
                                    options={componentState.facilityOptions}>
                                </CFormSelect>
                            </div>
                            <div className="form-group">
                                <label className="form-label mb-1">{t('patientlist.filters.filterby')}</label>
                                <CFormSelect onChange={e => handleFilterOptionChange(e.target.value)}
                                             style={{ width: '182px' }}
                                             value={componentState.selectedFilter}>
                                    {orgTypeId === OrgTypeRefId.PhysicianServices && <option value={PatientListFilter.MyOrganization}>{t('home.cards.myorganization')}</option>}
                                    <option value={PatientListFilter.EntireFacilityCensus}>{t('home.cards.entirefacilitycensus')}</option>
                                    <option value={PatientListFilter.Critical}>{t('home.cards.critical')}</option>
                                    <option value={PatientListFilter.Urgent}>{t('home.cards.urgent')}</option>
                                    <option value={PatientListFilter.Stable}>{t('home.cards.stable')}</option>
                                    <SecuredOption functionId={PatientListFilter.Readmissions} translationName="readmissions" />
                                    <SecuredOption functionId={PatientListFilter.AbnormalLabs} translationName="abnormallabs" />
                                    <SecuredOption functionId={PatientListFilter.AntibioticUsage} translationName="antibioticusage" />
                                    <SecuredOption functionId={PatientListFilter.PsychotropicPrescription} translationName="psychotropicprescription" />
                                    <SecuredOption functionId={PatientListFilter.WeightGain} translationName="weightgain" />
                                    <SecuredOption functionId={PatientListFilter.OpioidPrescription} translationName="opioidprescription" />
                                    <SecuredOption functionId={PatientListFilter.Anticoagulants} translationName="anticoagulants" />
                                    <TaxonomySecuredOption taxonomyCodeType="CARDIOLOGY" functionId={PatientListFilter.CardiologyConsult} translationName="consultcardiology" filterValue={PatientListFilter.CardiologyConsult} />
                                    <TaxonomySecuredOption taxonomyCodeType="NEPHROLOGY" functionId={PatientListFilter.NephrologyConsult} translationName="consultnephrology" filterValue={PatientListFilter.NephrologyConsult} />
                                    <TaxonomySecuredOption taxonomyCodeType="WOUND_CARE" functionId={PatientListFilter.WoundCareConsult} translationName="consultwoundcare" filterValue={PatientListFilter.WoundCareConsult} />
                                    <TaxonomySecuredOption taxonomyCodeType="PSYCH" functionId={PatientListFilter.PsychConsult} translationName="consultpsych" filterValue={PatientListFilter.PsychConsult} />
                                    <SecuredOption functionId={configData.PERMISSIONS.CCM_FILTER} translationName="ccm" filterValue={PatientListFilter.CCM} />
                                    <option value={PatientListFilter.Discharged}>{t('home.cards.discharged')}</option>
                                    <PracticeTypeOptions></PracticeTypeOptions>
                                </CFormSelect>
                            </div>
                            <div className="form-group">
                                <label className="form-label mb-1">{t('patientlist.filters.caretype')}</label>
                                <CDropdown className={"d-block"} autoClose="outside" style={{ width: '200px' }}>
                                    <CDropdownToggle custom>
                                        <button
                                            type="button"
                                            className="dropdown-toggle form-select text-start hide-after">
                                            {componentState.selectedCareTypeLabel || t('patientlist.filters.caretype')}
                                        </button>
                                    </CDropdownToggle>
                                    <CDropdownMenu style={{ width: '200px', padding: '0px' }}>
                                        {componentState.careTypesTree && (
                                            <div style={{ width: '100%' }}>
                                                <HierarchySelectTreeView
                                                    data={componentState.careTypesTree}
                                                    selected={componentState.selectedCareTypes}
                                                    setSelected={onCareTypeSelectChange}
                                                    type="Checkbox"
                                                    hideLabel={true}
                                                    showSelectAll={false}
                                                    keepParentOrder={true}
                                                    useSearch={false}
                                                />
                                            </div>
                                        )}
                                    </CDropdownMenu>
                                </CDropdown>
                            </div>
                            <div className="form-group">
                                <label className="form-label mb-1">{t('patientlist.filters.tag')}</label>
                                <CDropdown className={"d-block"} autoClose="outside" style={{ width: '220px' }}>
                                    <CDropdownToggle custom>
                                        <button
                                            type="button"
                                            className="dropdown-toggle form-select text-start hide-after"                                        >
                                            {componentState.selectedTagLabel || t('patientlist.filters.tag')}
                                        </button>
                                    </CDropdownToggle>
                                    <CDropdownMenu style={{ width: '220px', padding: '0px' }}>
                                        {componentState.loadingTagsData ? (
                                            <div style={{ padding: '20px', textAlign: 'center' }}>
                                                Loading tags...
                                            </div>
                                        ) : componentState.tagsTree ? (
                                            <div style={{ width: '100%', maxHeight: '60vh', overflowY: 'auto' }}>
                                                <HierarchySelectTreeView
                                                    data={componentState.tagsTree}
                                                    selected={componentState.selectedTags}
                                                    setSelected={onTagSelectChange}
                                                    type="Checkbox"
                                                    hideLabel={true}
                                                    showSelectAll={false}
                                                    keepParentOrder={true}
                                                    strictParentChild={true}
                                                    useSearch={false}
                                                />
                                            </div>
                                        ) : (
                                            <div style={{ padding: '20px', textAlign: 'center' }}>
                                                No tags available
                                            </div>
                                        )}
                                    </CDropdownMenu>
                                </CDropdown>
                            </div>
                            <div className="d-flex align-items-end">
                                <SecondaryIconButton
                                    tooltipContent={t('patient.patientcard.header.export')}
                                    icon={renderFileDownloadIcon()}
                                    callback={handleExportPatientList}
                                />
                            </div>
                        </Box>
                    </CCol>
                </CRow>
                {/*@ts-ignore: Overriding column label component incompatibility*/}
                <Grid sortingColumn={componentState.sortingColumn}  sortingDirection={componentState.sortingDirection} 
                    columns={columns}
                    onSorterChange={onSorterChange}
                    onSelectedItemsChange={onSelectPatientHandler}
                    loading={!componentState.isLoaded}
                    scopedColumns={scopedColumns}
                    items={getFilterData()} allowFilter headerClassName="patient-grid-header"
                    onColumnFilterChange={onColumnFilterChange}
                    columnFilterValue={componentState.columnFilterValue}
                    inputClassName="table-patient-list sticky-header"
                />
                <CModal
                    className="show d-block"
                    alignment="center"
                    backdrop="static"
                    keyboard={false}
                    portal
                    visible={componentState.modalVisible}
                    onClose={handleClose}
                >
                    <ModalHeader titleCode={componentState.selectedFilter === PatientListFilter.EntireFacilityCensus ? t('patientlist.modals.confirmation.tomeheader') : t('patientlist.modals.confirmation.tootherheader')} />
                    <CModalBody className="text-center mt-2">
                        <b>
                            {
                                componentState.selectedFilter === PatientListFilter.EntireFacilityCensus ?
                                    componentState.selectedPatients.length <= 1 ? t('patientlist.modals.confirmation.tomeone') : t('patientlist.modals.confirmation.tomemultiple') :
                                    componentState.selectedPatients.length <= 1 ? t('patientlist.modals.confirmation.tootherone') : t('patientlist.modals.confirmation.toothermultiple')
                            }
                        </b>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn me-2" onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <CButton className="btn-main ms-2" onClick={toggleMoveToMyOrg}>
                                {componentState.selectedFilter === PatientListFilter.EntireFacilityCensus ? t('global.buttons.text.move') : t('global.buttons.text.remove')}
                            </CButton>
                        </>
                    </ModalFooter>
                </CModal>
                <CareTypeHistoryModal
                    showModal={componentState.selectedAdmissionId.length > 0}
                    handleCloseModal={handleAdmissionClose}
                    admissionId={componentState.selectedAdmissionId}
                    orgId={componentState.selectedFacilityOption}
                    createdBy={connectedUser.userid}
                    refreshParentData={fetchAdmittedPatientsData}
                    patientName={previewPatient ? `${previewPatient.firstname} ${previewPatient.lastname}` : undefined}
                />
            </CCardBody>
        </CCard>
    );
}
