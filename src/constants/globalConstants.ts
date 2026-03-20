import { RoleBillableType } from "./enums";

// Menu/Feature item ids
export const dashboardItemId: string = "502e5b02-8ff5-4f7f-b6cc-cd7dcd48dd18";
export const profileItemId: string = '01b33822-0e92-4020-ab20-07381cf0ef02'
export const addPatientItemId: string = 'fc676ba9-8896-4686-bee3-1e51321ecfbe'
export const patientListItemId: string = '183cd4ce-3c33-401c-8e4e-bd4772385c01';
export const roundingItemId: string = 'b867276d-ca94-4dc1-976b-8d775c0c4cc8';
export const aaristaAcademyItemId: string = '55d88585-3a1b-411b-8c62-d3b3ea292849';
export const encounterItemPrefixKey: string = 'encounter';
export const telehealthItemKey: string = 'telehealthsection';
export const chatProviderItemId = "629400e8-1b68-43ef-a250-7454a612f448";
export const importPatientItemId: string = 'fbbca44c-f5be-4a37-8c75-ef71c52f84db';
// Storage keys
export const referenceStorageKey: string = '__references';
export const referenceFunctionStorageKey: string = '__referenceFunctions';
export const vitalRangesStorageKey: string = '__vitalranges';
export const cptCodesStorageKey: string = '__cptcodes';
export const cptCodeAddOnsStorageKey: string = '__cptcodeaddons';
export const refModifiersStorageKey: string = '__refmodifiers'
export const refRacesStorageKey: string = '__refraces';
export const tokenSessionItemKey: string = '___actowrefto';
export const currentPageSessionItemKey: string = '___currentPage';
export const currentTabIdItemKey: string = '___currentTabId';
// Rounding common storage keys
export const SVN_ROUNDING_PATIENT_NAME_FILTER = 'rospnf';
export const SVN_ROUNDING_PATIENT_ID_FILTER = 'rospid';
export const SVN_ROUNDING_SELECTED_NOTIFICATION_TYPES = 'rosnt';
export const SVN_ROUNDING_SELECTED_FACILITY = 'rosf';
export const SVN_ROUNDING_SELECTED_FACILITIES = 'rosfs';
// Census Filter storage keys
export const CENSUS_SELECTED_STATE = 'censtate';
export const CENSUS_SELECTED_REGION = 'cenregion';
export const CENSUS_SELECTED_FACILITY = 'cenfacility';
// Direct Message storage keys
export const SVN_DIRECT_MESSAGE_CHAT_ID = 'dmci';

// Scheduler storage keys
export const FACILITY_SCHEDULER_CONFIG = 'facilitySchedulerConfig';
export const PROVIDER_SCHEDULER_CONFIG = 'providerSchedulerConfig';
// Insurance Audit storage keys
export const SVN_INSURANCE_LIST_LAST_SEEN_PROVIDER = 'illsp';
export const SVN_INSURANCE_LIST_SORTING_COLUMN = 'illsc';
export const SVN_INSURANCE_LIST_SORTING_DIRECTION = 'illsd';
// Audit log key
export const AUDIT_LOG = 'auditlog';

//Speech to text config
export const SVN_SPEECH_TO_TEXT_CONFIG = "ssttcfg";
export const SVN_DEEPGRAM_CONFIG = "dgcfg"
// Cosigning storage keys
export const SVN_COSIGNING_FACILITY = 'cosfac';
export const SVN_COSIGNING_STATE = 'cossta';

export const SVN_USER_ORGANIZATION = "ssorg";

export const SVN_SELECTED_FACILITY = "ssfac";

export const SVN_USER_ORG_LOGO = "ssorglogo";

export const SVN_USER_SIGNATURE = "ssesignature";

export const ACO_IMPORT_PATIENTS = 'acoip';

export const ACO_IMPORT_PROGRESS = 'acoipg';
export const ACO_IMPORT_FILTER = 'acoif';

// Home page alert 
export const alertDismissedKey: string = '__alertdismissed';
// DataSource default value
export const dataSourceValue: string = 'Altea';
// labs tab
export const MAX_LAB_ROW: number = 20;
export const MAX_LAB_COLUMN: number = 7;
export const DATES_FOR_PAGE: number = 7;
// AI labs tab
export const MAX_LABS_SELECTED_IN_ROW: number = 7;
export const MAX_LABS_SELECTED_IN_COLUMN: number = 20;
export const MAX_LABS_COLUMNS_PER_PAGE: number = 7;

export const DATE_FORMAT_PATIENT_CHART: string = "MM/DD/YY";

export const INPUT_TEXT_MAX_LENGTH: number = 4000;
export const ASSESSMENT_TEXT_MAX_LENGTH: number = 4000;
export const INPUT_TEXT_MAX_6000 = 6000;
export const REASON_TEXT_MAX_LENGTH:number = 2000;
export const DEFAULT_DEBOUNCE_MS: number = 500;
// DataSources
export const DATASOURCE_PCC = "PointClickCare";
export const DATASOURCE_ALTEA = "Altea";
export const DATASOURCE_HEALTH_GORILLA = "HealthGorilla";
export const DATASOURCE_AARISTA_HEALTH_GORILLA = "Aarista-HealthGorilla";
export const DATASOURCE_MATRIX_CARE = "MatrixCare";

export const PATIENT_IMPORTSINGLE = "patient.importSingle";
export const PATIENT_UPDATELOCATION = "patient.updateLocation";
export const PATIENT_IMPORTCLINICALDATA = "patient.importClinicalData";

//macro
export const MACRO_KEY_MAX_LENGTH = 20;
export const MACRO_VALUE_MAX_LENGTH = 4000;

export const TELEHEALTH_CREDENTIAL = 'telehealthcredential_';
export const TELEHEALTH_ROOM = 'telehealthroom_';

//academy
export const ACADEMYVIDEOTRACKING = 'avt';
export const ALL_CATEGORIES_VALUE = 'all';

//Error code
export const ErrorCodes = {
    RequirePrimaryCode: 'RequirePrimaryCode',
    PCCUnauthorized: 'PCCUnauthorized'
};


export const MEDICATIONCLASS = [
    "antihypertensive",
    "diuretics",
    "anticoagulants",
    "antidiabetics",
    "analgesics",
    "antipsychotropics",
    "analgesics - opiates",
    "thyroid agents",
    "antibiotics",
    "antivirals",
    "antifungals",
    "laxatives",
    "misc."
]

export const SORT_ASCENDING = "ascending"
export const SORT_DESCENDING  = "descending"
export const GROUP_CODE_VALUE = {
    "Nursing_Facility": "Nursing Facility Codes",
    "AL_IL_POS": "Assisted Living/Indep. Living Codes",
    "Inpatient_Rehab": "Inpatient Codes",
    "Outpatient" : "Outpatient/Office Codes",
    "AWV": "Annual Wellness Visit Codes",
    "CCM": "Chronic Care Management Codes",
    "Behavioral": "Behavioral Health Codes",
    "Secondary": "Secondary Codes",
    "WC": "Wound Care Codes",
    "HCPCS": "HCPCS Codes",
} as Record<string, string>;

export const PROGRESS_NOTE_CODE_GROUPS = ["Nursing_Facility", "Inpatient_Rehab", "AL_IL_POS", "Outpatient", "Secondary", "HCPCS"];

export const AWV_ADDENDUM_BILLING_CODES = ["G0438", "G0439", "G0402"];
export const CCM_ADDENDUM_BILLING_CODES = ["99437", "99487", "99489", "99491"]

export const VBC_FILTER = "VBC"
export const VBC_FILTER_ALL = "VBC_ALL"

export enum VitalType {
    BloodPressure = "Blood Pressure mmHg",
    BloodSugar = "Blood Sugar    mg/dL",
    HeartRate = "Heart Rate     bpm",
    Respiratory = "Respiratory    bpm",
    Temperature = "Temperature    °F",
    O2Saturation = "O2 Saturation  %",
    Height = "Height         in.",
    Weight = "Weight         lbs.",
    PainLevel = "Pain Level     (0-10)"
}

export const VITAL_DATA = [
    { value: VitalType.BloodPressure, typeId: 2707, unitId: 2716},
    { value: VitalType.BloodSugar, typeId: 2708, unitId: 2717},
    { value: VitalType.HeartRate, typeId: 2710, unitId: 2721},
    { value: VitalType.Respiratory, typeId: 2711, unitId: 2722},
    { value: VitalType.Temperature, typeId: 2709, unitId: 2719},
    { value: VitalType.O2Saturation, typeId: 2712, unitId: 2723},
    { value: VitalType.Height, typeId: 2714, unitId: 2726},
    { value: VitalType.Weight, typeId: 2713, unitId: 2724},
    { value: VitalType.PainLevel, typeId: 2715, unitId: 2747},
]

// Date Constants

export const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

export const monthMap: { [key: number]: string } = {
    1: "January",
    2: "February",
    3: "March",
    4: "April",
    5: "May",
    6: "June",
    7: "July",
    8: "August",
    9: "September",
    10: "October",
    11: "November",
    12: "December"
}

export const states = [
    'AL',
    'AK',
    'AZ',
    'AR',
    'CA',
    'CO',
    'CT',
    'DE',
    'DC',
    'FL',
    'GA',
    'HI',
    'ID',
    'IL',
    'IN',
    'IA',
    'KS',
    'KY',
    'LA',
    'ME',
    'MD',
    'MA',
    'MI',
    'MN',
    'MS',
    'MO',
    'MT',
    'NE',
    'NV',
    'NH',
    'NJ',
    'NM',
    'NY',
    'NC',
    'ND',
    'OH',
    'OK',
    'OR',
    'PA',
    'PR',
    'RI',
    'SC',
    'SD',
    'TN',
    'TX',
    'UT',
    'VT',
    'VA',
    'WA',
    'WV',
    'WI',
    'WY'
];

export const guidEmpty = "00000000-0000-0000-0000-000000000000"
export const monthNumberToShortenedString: Record<number, string> = {
    1: "JAN",
    2: "FEB",
    3: "MAR",
    4: "APR",
    5: "MAY",
    6: "JUN",
    7: "JUL",
    8: "AUG",
    9: "SEP",
    10: "OCT",
    11: "NOV",
    12: "DEC"
}

export const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
export const milliSecondsOneDay = 24 * 60 * 60 * 1000; // milliseconds in a day
export const isSmallScreen = window.screen.width < 1440;

export const GENERAL_BILLABLE_ELIGIBILITY = [
    RoleBillableType.Physician,
    RoleBillableType.APP,
    RoleBillableType.LCSW,
    RoleBillableType.Scribe,
    RoleBillableType.MA
]

export const USER_BILLABLE_ELIGIBILITY = new Set([
    RoleBillableType.Physician,
    RoleBillableType.APP,
    RoleBillableType.LCSW
])

// Cache
export const ALPHABET_SORT_TYPES = [
    "A-Z", "Z-A"
]

export const STATUS_SORT_TYPES = [
    "Active", "Inactive"
]

export const NOT_MENTIONED = 'Not Mentioned';

// Data Lookup content length values
export const DL_MAX_LENGTH_CONTENT_ALLERGY = 350;
export const DL_MAX_LENGTH_CONTENT_IMMUNIZATION = 350;