import { Badge, BadgeProps } from "@mui/material";
import styled from "styled-components";
import { PatientInfo, ScheduledNotificationStatus } from "../services/AdmissionService";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { PatientListFilter } from "../constants/enums";
import configData from '../config.json'
import { GlobalInfo } from "../contexts/GlobalContext";
import CCMGreen from '../assets/images/patient-icons/CCMGreen.svg'
import CCMRed from '../assets/images/patient-icons/CCMRed.svg'
import CCMBlue from '../assets/images/patient-icons/CCMBlue.svg'
import CCMPurple from '../assets/images/patient-icons/CCMPurple.svg'
import moment from "moment";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { KeyValuePair } from "../services/AdministrationService";
import { EncounterDetails } from "../services/AdmissionService";
import { isSmallScreen } from "../constants/globalConstants";
import { TreeInfo, createDataTree, enumerate } from "./TreeHelper";
import { GetReferencesSelectOptionsByTypeName } from "./GlobalHelper";
import OrganizationService from "../services/OrganizationService";
import TagService from "../services/TagService";
import { OrgTypeRefId } from "../constants/enums";
import { t } from "i18next";
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import AddIcon from '@mui/icons-material/Add';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

// Shared session variable names for Patient List filters
export const SVN_SELECTED_FACILITY = 'plsf';
export const SVN_FILTER_OPTION = 'plfo';
export const SVN_SELECTED_CARE_TYPES = 'plsct';
export const SVN_SELECTED_TAGS = 'plst';
export const SVN_PATIENT_LIST_SORTING_COLUMN = 'plsc';
export const SVN_PATIENT_LIST_SORTING_DIRECTION = 'plsd';
export const SVN_PATIENT_LIST_ROOM_INPUT = 'plri';
export const SVN_PATIENT_LIST_PATIENT_NAME_INPUT = 'plpni';
export const SVN_PATIENT_LIST_LAST_SEEN_PHYSICIAN = 'pllsp';
export const SVN_PATIENT_LIST_LAST_SEEN_APP = 'pllsapp';
export const SVN_PATIENT_LIST_SELECTED_PATIENTS = 'plsps';
export const SVN_PATIENT_LIST_OTHER_SELECTED = 'plops';
export const SVN_PATIENT_LIST_RELOAD_FLAG = 'plrf';

export const ALL_OPTION = 'all';
export const CARE_TYPE_KEYS = ['LTC', 'SNF', 'ALF', 'OUTPATIENT', 'ILF/Home', 'LTAC', 'ICF', 'GroupHome', 'PRTC'];


export const StratificationBullet = styled.span`
        width: 30px;
        border-radius: 6px;
        height: 12px;
        display: inline-block;
    `
export const StyledBadge = styled(Badge)<BadgeProps>(({ theme }) => ({
    '& .MuiBadge-badge': {
        fontSize: '10px !important',
        height: '12px  !important',
        top: '3px  !important'
    },
}));

export const CCMColor : Record<number, string> = {
    [configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED]: "#d0ddea",
    [configData.CONSENT_STATUSES.REFUSED]: "#f06a6c",
    [configData.CONSENT_STATUSES.CONSENTED]: "#5bd9b3",
    [configData.CONSENT_STATUSES.VERIFIED]: "#3e9bd3",
    [configData.CONSENT_STATUSES.NOT_ELIGIBLE]: "#e021e0",
} as const;

export const CCMBadge = (refId: number) => {
    const hashmap: Record<number, string> = {
        [configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED]: CCMRed,
        [configData.CONSENT_STATUSES.REFUSED]: CCMRed,
        [configData.CONSENT_STATUSES.CONSENTED]: CCMGreen,
        [configData.CONSENT_STATUSES.VERIFIED]: CCMBlue,
        [configData.CONSENT_STATUSES.NOT_ELIGIBLE]: CCMPurple
    }
    return hashmap[refId]
}

export const CCMStyleTag = (refId: number) => {
    const hashmap: Record<number, string> = {
        [configData.CONSENT_STATUSES.REFUSED]: 'danger',
        [configData.CONSENT_STATUSES.CONSENTED]: 'success',
        [configData.CONSENT_STATUSES.VERIFIED]: 'primary',
        [configData.CONSENT_STATUSES.NOT_ELIGIBLE]: 'purple'
    }
    return hashmap[refId]
}

export const CCMTypesAvailable = [
    configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED,
    configData.CONSENT_STATUSES.REFUSED,
    configData.CONSENT_STATUSES.CONSENTED,
    configData.CONSENT_STATUSES.VERIFIED,
    configData.CONSENT_STATUSES.NOT_ELIGIBLE,

] as const;

export const getStratificationColorFromSeverity = (severity: number | undefined): string => {
    switch (severity) {
        case 2: return "#ff6b6b";
        case 1: return "#fecb58";
        case -1: return 'transparent';
        default: return "#33d9b3"
    }
}

export const getStratificationColor = (severity: number | undefined | null): string => {
    switch (severity) {
        case 2: return "#ff6b6b";
        case 1: return "#fecb58";
        default: return "#33d9b3"
    }
}

export const PatientListIndicators = (props: { item: PatientInfo, claims: any, globalInfo?: GlobalInfo, selectedFacilityOption: string }) => {
    const dateFormat = props.claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;

    const getAppointmentIndicatorColor = (scheduledNotificationStatus: ScheduledNotificationStatus, notcontractedpatient: boolean | null) => {
        const hashmap = {
            [ScheduledNotificationStatus.NONE]: "#ccc",
            [ScheduledNotificationStatus.PAST_EXISTS]: "rgb(255, 107, 107)",
            [ScheduledNotificationStatus.TODAY_EXISTS]: "#33d9b3",
            [ScheduledNotificationStatus.FUTURE_ONLY]: "#fecb58"
        }
        return notcontractedpatient ? hashmap[ScheduledNotificationStatus.NONE] : hashmap[scheduledNotificationStatus];
    }

    return (
        <>
            {
                props.item.schedulednotifications.length === 0 || props.item.notcontractedpatient ?
                    <CalendarMonthIcon style={{ color: getAppointmentIndicatorColor(props.item.schedulednotificationstatus, props.item.notcontractedpatient), fontSize: '12px !important', marginRight: '5px'}}/> :
                    <OverflowToolTip
                        title={
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {
                                    props.item.schedulednotifications.map((notification, i) => (
                                        <div key={i} style={{ fontSize: '0.75rem', display: 'inline-flex', justifyContent: 'space-between' }}>
                                            <div>
                                                {moment.utc(notification.scheduledfor).local().format(dateFormat)} - {notification.name} - {notification.providerfirstname} {notification.providerlastname}
                                            </div>
                                            <div>

                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        }
                    >
                        <StyledBadge badgeContent={props.item.schedulednotifications.length} color="primary" >
                            <CalendarMonthIcon style={{ color: getAppointmentIndicatorColor(props.item.schedulednotificationstatus, props.item.notcontractedpatient), fontSize: '12px !important', marginRight: '5px' }} />
                        </StyledBadge>
                    </OverflowToolTip>
            }
            {
                props.item.notcontractedpatient ?
                    <StratificationBullet style={{backgroundColor: getStratificationColor(props.item.severity), marginLeft: '1rem'}} /> :
                    <span style={{marginLeft: '1rem'}}></span>
            }
        </>
    )

}

export const calcDaysToDos = (dos: Date) => {
    const today = new Date();
    today.setHours(0);
    today.setMinutes(0);
    today.setSeconds(0);
    return (today.getTime() - (new Date(dos)).getTime()) / (1000 * 3600 * 24);
}

export const getLastSeenDays = (daysCount: number): string => {
    if (Math.round(-daysCount) === 0) {
        return "Today";
    } else if (Math.round(daysCount) == -1) {
        return "Tomorrow";
    } else if (Math.round(daysCount) == 1) {
        return "Yesterday";
    } else if (daysCount < -1) {
        return `In ${Math.round(-daysCount)}d`;
    } else {
        return `${Math.round(daysCount)}d ago`;
    }
};


export const applyPatientFilter = (selectedFilter: string, patients: PatientInfo[]): PatientInfo[] => {
    switch (selectedFilter as PatientListFilter) {
        case PatientListFilter.Critical:
        case PatientListFilter.Urgent:
        case PatientListFilter.Stable:
            patients = patients.filter(p => (p.stratification?.severity ?? 0) === (parseInt(selectedFilter)));
            break;
        default:
            break;
    }
    return patients;
}

export const renderHorizontalRuleIcon = () => {
    return <HorizontalRuleIcon fontSize="small" style={{color: '#f36760', width: '0.75em', height: '0.75em'}} />
}

export const renderAddIcon = () => {
    return <AddIcon fontSize="small" style={{color: '#249304', width: '0.75em', height: '0.75em'}} />
}

export const renderFileDownloadIcon = () => {
    return <FileDownloadIcon fontSize="small" style={{color: '#051201ff', width: '0.75em', height: '0.75em'}} />
}


export const formatName = (isSmallScreen: boolean, firstName: string, lastName: string) => {
    if(isSmallScreen) {
        return `${(firstName && firstName.length > 0) ? (firstName.substring(0, 1) + '. ') : ''}${lastName}`;
    } else {
        return `${lastName}${(firstName && firstName.length > 0) ? ', ' + firstName : ''}`;
    }
}

export const formatPatientName = (item: PatientInfo) => formatName(isSmallScreen, item.patientfirstname, item.patientlastname);

export const formatProviderName = (item: EncounterDetails) => formatName(isSmallScreen, item.providerfirstname, item.providerlastname);

export type FilterCondition<T> = {
    property: keyof T;
    value: T[keyof T];
};

export function buildFilterPredicate<T>(conditions: FilterCondition<T>[]): (item: T) => boolean {
    return (item: T) => conditions.some((condition) => item[condition.property] === condition.value);
}

export const buildTagsTree = async (
    currentUser: any,
): Promise<TreeInfo> => {
    const orgService = new OrganizationService();
    const tagService = new TagService();

    try {
        const fetchCCMConsentStatuses = async () => {
            const ccmConsentStatusSelectOptions = (
                await GetReferencesSelectOptionsByTypeName("CONSENT_STATUS")
            )
            .sort((a, b) => Number(a.value!) - Number(b.value!));
            return ccmConsentStatusSelectOptions;
        };
        const [contractsACO, customTags, ccmConsentStatuses] = await Promise.all([
            orgService.GetAcoByOrganizationId(currentUser.orgid),
            tagService.getListTagFullForProvider(),
            fetchCCMConsentStatuses()
        ]);

        const masterData = [
            { id: ALL_OPTION, name: 'All' },
            { id: 'onleave', name: 'On Leave' },
            { id: 'ccm', name: 'CCM' },
            ...ccmConsentStatuses.map(status => ({
                id: `ccm:${status.value}`,
                name: status.label!.replace(/^CCM - /, ''),
                parentid: 'ccm'
            })),
            { id: 'hospice', name: 'Hospice' },
            { id: 'aco', name: 'ACO' },
            { id: 'hqn', name: 'HQN' },
            { id: 'tag', name: 'Custom tag' },
        ];

        const acoFacilities = contractsACO.filter(x => x.typeid === OrgTypeRefId.AccountableCareOrganization);
        const hqnFacilities = contractsACO.filter(x => x.typeid === OrgTypeRefId.HQN);

        const sortAcoFacilities = [...acoFacilities].sort((a, b) => a.name.localeCompare(b.name));
        const sortHqnFacilities = [...hqnFacilities].sort((a, b) => a.name.localeCompare(b.name));

        const sortItems = [
            ...sortAcoFacilities.map(facility => ({ id: `aco:${facility.id}`, name: facility.name, parentid: 'aco' })),
            ...sortHqnFacilities.map(facility => ({ id: `hqn:${facility.id}`, name: facility.name, parentid: 'hqn' })),
            ...customTags.map(tag => ({ id: `tag:${tag.id}`, name: tag.tagName, parentid: 'tag' }))
        ];

        return createDataTree([...masterData, ...sortItems]);
    } catch (error) {
        return {
            tree: [],
            expandedItems: ['ccm']
        };
    }
};

export const buildCareTypesTree = (patients: PatientInfo[], selectedFilter: string): TreeInfo => {
    const getPatientsCount = (careType: 'LTC' | 'SNF' | 'ALF' | 'OUTPATIENT' | 'ILF/Home' | 'LTAC' | 'ICF' | 'GroupHome' | 'PRTC'): number => {
        if (patients && patients.length > 0) {
            let filteredData: PatientInfo[] = applyPatientFilter(selectedFilter, patients);
            return filteredData.filter(p => p.caretype === careType).length;
        }
        return 0;
    };

    const getTotalPatientsCount = (): number => {
        if (patients && patients.length > 0) {
            let filteredData: PatientInfo[] = applyPatientFilter(selectedFilter, patients);
            return filteredData.length;
        }
        return 0;
    };

    return {
        tree: [
            { id: ALL_OPTION, name: `${t('global.labels.all')} (${getTotalPatientsCount()})`, level: 0 },
            { id: 'LTC', name: `${t('home.cards.ltcpatients')} (${getPatientsCount('LTC')})`, level: 0 },
            { id: 'SNF', name: `${t('home.cards.snfpatients')} (${getPatientsCount('SNF')})`, level: 0 },
            { id: 'ALF', name: `${t('home.cards.alfpatients')} (${getPatientsCount('ALF')})`, level: 0 },
            { id: 'OUTPATIENT', name: `${t('home.cards.outpatients')} (${getPatientsCount('OUTPATIENT')})`, level: 0 },
            { id: 'ILF/Home', name: `${t('home.cards.ilfpatients')} (${getPatientsCount('ILF/Home')})`, level: 0 },
            { id: 'LTAC', name: `${t('home.cards.ltacpatients')} (${getPatientsCount('LTAC')})`, level: 0 },
            { id: 'ICF', name: `${t('home.cards.icfpatients')} (${getPatientsCount('ICF')})`, level: 0 },
            { id: 'GroupHome', name: `${t('home.cards.grouphomepatients')} (${getPatientsCount('GroupHome')})`, level: 0 },
            { id: 'PRTC', name: `${t('home.cards.prtcpatients')} (${getPatientsCount('PRTC')})`, level: 0 }
        ],
        expandedItems: []
    };
};

export const generateCareTypeLabel = (selectedTypes: string[], patients: PatientInfo[], selectedFilter: string): string => {
    const getTotalPatientsCount = (): number => {
        if (patients && patients.length > 0) {
            let filteredData: PatientInfo[] = applyPatientFilter(selectedFilter, patients);
            return filteredData.length;
        }
        return 0;
    };

    if (selectedTypes.length === 0) return t('patientlist.filters.caretype');
    if (selectedTypes.length === 7) return `${t('global.labels.all')} (${getTotalPatientsCount()})`;
    if (selectedTypes.length === 1) {
        const typeMap: Record<string, string> = {
            'all': t('global.labels.all'),
            'LTC': t('home.cards.ltcpatients'),
            'SNF': t('home.cards.snfpatients'),
            'ALF': t('home.cards.alfpatients'),
            'OUTPATIENT': t('home.cards.outpatients'),
            'ILF/Home': t('home.cards.ilfpatients'),
            'LTAC': t('home.cards.ltacpatients'),
            'ICF': t('home.cards.icfpatients'),
            'GroupHome': t('home.cards.grouphomepatients'),
            'PRTC': t('home.cards.prtcpatients')
        };
        return typeMap[selectedTypes[0]] || t('patientlist.filters.caretype');
    }
    return `${selectedTypes.length} ${t('global.multiselect.itemsselected')}`;
};

export const findTagNameById = (id: string, tagsTree?: TreeInfo): string | undefined => {
    const tree = tagsTree?.tree ?? [];
    let result: string | undefined;

    enumerate(tree, (node: any) => {
        if (node.id?.toString() === id) {
            result = node.name as string;
        }
    });

    return result;
};

export const generateTagLabel = (selectedTags: string[], tagsTree?: TreeInfo): string => {
    if (selectedTags.length === 0) return t('patientlist.filters.tag');
    if (selectedTags.includes(ALL_OPTION)) return t('global.labels.all');

    if (selectedTags.length === 1) {
        const id = selectedTags[0];

        if (
            id.startsWith('ccm:') ||
            id.startsWith('aco:') ||
            id.startsWith('hqn:') ||
            id.startsWith('tag:')
        ) {
            const name = findTagNameById(id, tagsTree) || 'Selected Tag';
            const prefix = id.split(':')[0];
            const prefixLabelMap: Record<string, string> = {
                ccm: 'CCM',
                aco: 'ACO',
                hqn: 'HQN',
                tag: 'Tag',
            };
            const prefixLabel = prefixLabelMap[prefix] ?? prefix.toUpperCase();
            return `${prefixLabel} - ${name}`;
        }

        const tagMap: Record<string, string> = {
            'all': t('global.labels.all'),
            'hospice': 'Hospice',
            'onleave': 'On Leave',
        };
        return tagMap[id] || 'Selected Tag';
    }

    return `${selectedTags.length} ${t('global.multiselect.itemsselected')}`;
};
