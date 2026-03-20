import { Option } from '@coreui/react-pro/dist/components/multi-select/CMultiSelect';
import { decodeToken } from 'react-jwt';
import moment from 'moment';
import config from 'config.json'
import logo from '../assets/images/brand/Aarista-Logo.png'
import ReferenceService, { Reference } from '../services/ReferenceService';

import { SelectOption } from '../components/form/SelectControl';
import { prettifyJson } from '../utils/jsonUtils';
import CommonApi from '../services/CommonApi';
import { Questionnaire, QuestionniareRequest } from '../services/QuestionnaireService';
import { IdAndName, KeyValuePair, OrganizationDataSourceResponse, User } from '../services/AdministrationService';
import { Encounter, EncounterTypesMapping } from 'services/EncounterService';
import { DATASOURCE_PCC, guidEmpty, isSmallScreen, monthMap, tokenSessionItemKey } from 'constants/globalConstants';
import configData from "../config.json"
import { ReadableStreamDefaultReadResult } from 'stream/web';

export const brandName = <img src={logo} className="brand-main-logo" alt="Altea Healthcare" />

export type UserPreferenceItem = {
    ID: string,
    TYPE: string,
    DEFAULT_VALUE: string
}

export type TokenInfo = {
    signalRToken: string | null,
    accessToken: string | null,
    refreshToken: string | null
}

export type PhoneValidationResult = {
    isValid: boolean,
    formattedNumber: string | null,
    rawNumber: string,
    countryCallingNumber: string | null
}

let _referenceService: ReferenceService | null = null;
const getReferenceService = () => {
    if (!_referenceService) _referenceService = new ReferenceService();
    return _referenceService;
};
export const normalizePhone = (phone?: string) => {
    if (phone == null)
        return "";

    var cleaned = ('' + phone).replace(/\D/g, '');
    var match = cleaned.match(/^(1|)?(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        var intlCode = (match[1] ? '+1 ' : '');
        return [intlCode, '(', match[2], ') ', match[3], '-', match[4]].join('');
    }

    return "";
}

export const ValidateEmail = (email:string) : boolean =>
{
    return !!email.toLowerCase().match(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/);
}

export const ValidateAndParsePhone = (phone:string, countryCode: string = 'US') : PhoneValidationResult => 
{
    let phoneUtil = require('google-libphonenumber').PhoneNumberUtil.getInstance();
    let number = "";
    let isValidNumber: boolean = false;
    try{
        number = phoneUtil.parseAndKeepRawInput(phone,countryCode);
        isValidNumber = (phoneUtil.isValidNumber(number) && phoneUtil.isPossibleNumber(number));
    }catch(e){};     
    
    let result: PhoneValidationResult = { isValid :isValidNumber, formattedNumber : null , rawNumber : phone , countryCallingNumber : null};
    
    if(result.isValid){
        const PNF = require('google-libphonenumber').PhoneNumberFormat;
        result.formattedNumber = phoneUtil.format(number, PNF.E164);
        result.countryCallingNumber = phoneUtil.formatOutOfCountryCallingNumber(number, countryCode)
    }
    
    return result;
}

export const HasUserPermission = (permission: string, permissions?: string[], defaultValue: boolean = false): boolean => {
    const shortPermission = permission.substring(0,3) + permission.substring(permission.length-2);
    if(permissions){
        return (permissions.find(value => value.length > 5 ? value === permission : value === shortPermission)) !== undefined;
    }
    else{
        let tokens = getTokenInformationFromSession();
        if(tokens && tokens.accessToken){
            const decodedToken: any = decodeToken(tokens.accessToken)
            const permissions: string[] = decodedToken.Permission;
            if(permissions){
                return (permissions.find(value => value.length > 5 ? value === permission : value === shortPermission)) !== undefined;
            }
        }
    }
    return defaultValue;
}

export const OptionsFromList = (list: any[], valueKey?: string, textKey?: string, optionalItemLabel?: string, disabledItems?: string[] | undefined, selectItem?: string[] | undefined, disableAllItems?: boolean): Option[] => {
    let options: Option[] = [];
    if (optionalItemLabel) {
        options.push({ value: "", text: optionalItemLabel });
    }
    list.forEach(dataItem => options.push({
        value: dataItem[valueKey ?? 'value'],
        text: dataItem[textKey ?? 'text'],
        disabled: (disabledItems && disabledItems.filter(p => p === dataItem[valueKey ?? 'value']).length > 0) || disableAllItems === true,
        selected: (selectItem && selectItem.filter(p => p === dataItem[valueKey ?? 'value']).length > 0)
    }));
    return options;
}

export async function GetReferencesOptionsByTypeName(typename: string, labelMode?: "value" | "desc" | "valueAndDesc", selectItems?: string[] | undefined, disabled?: boolean): Promise<Option[]> {
    let options: Option[] = [];
    let references = await getReferenceService().GetReferencesByTypeName(typename);
    references.sort((o: Reference) => o.orderby ?? 0).forEach((dataItem: Reference) => {
        let option: Option = { value: dataItem.id.toString().replaceAll(",",""), text: dataItem.value, disabled: disabled }
        switch (labelMode) {
            case "desc": option.text = dataItem.text; break;
            case "valueAndDesc": option.text = (dataItem.value + " - " + dataItem.text); break;
            default: option.text = dataItem.value; break;
        }
        if (selectItems && selectItems.filter(p => p === option.value.toString()).length > 0) {
            option.selected = true;
        }
        options.push(option);
    });
    return options;
}

export async function GetReferencesSelectOptionsByTypeName(typename: string, labelMode?: "value" | "desc" | "valueAndDesc", selectedItem?: string): Promise<SelectOption[]> {
    let references = await getReferenceService().GetReferencesByTypeName(typename);
    return referencesToSelectOptions(references, labelMode, selectedItem);
}

export const getReferrenceTypeValue = (references: Reference[], id: number | null) => {
    const items = references[0] ? references.filter((ref: Reference) => ref.id === id) : []
    return (items.length > 0) ? items[0].value : "";
}

export const getReferrenceTypeText = (references: Reference[], id: number) => {
    const items = references[0] ? references.filter((ref: Reference) => ref.id === id) : []
    return (items.length > 0) ? items[0].text : "";
}

export const getReferenceTypeId = (references: Reference[], value: string, type: string) => {
    const item = references[0] ? references.filter((c: Reference) => c.value === value && c.type === type) : [];
    return (item.length === 1) ? item[0].id : null;
}

export const getReferenceById = (references: Reference[], id: number): (Reference | undefined) => {
    var item = references.filter((c: Reference) => c.id === id);
    return (item.length === 1) ? item[0] : undefined;
}

export const getSuffixText = (suffixId: string | null | undefined, suffixReferences: Reference[]): string => {
    if (!suffixId || !suffixReferences.length) return '';

    const trimmedSuffixId = suffixId.toString().trim();
    if (!trimmedSuffixId) return '';
    
    const suffixIdNum = parseInt(trimmedSuffixId);
    if (isNaN(suffixIdNum)) return '';
    
    const suffixReference = getReferenceById(suffixReferences, suffixIdNum);
    return suffixReference ? suffixReference.value : '';
};

export const getReferencesByType = (references: Reference[],type: string) =>{
    return references.filter(c=>c.type === type)
} 

export const storeTokenInformationIntoSession = (tokens: any) => {
    sessionStorage.setItem(tokenSessionItemKey, prettifyJson({at: tokens.accessToken , rt: tokens.refreshToken, st: tokens.signalRToken}));
}

export const getTokenInformationFromSession = () : TokenInfo | undefined => {
    let tokens: TokenInfo | undefined = undefined;
    let tokensString = sessionStorage.getItem(tokenSessionItemKey);
    if( tokensString !== null){
        let parsedTokens = JSON.parse(tokensString);
        tokens = { accessToken: parsedTokens.at , refreshToken: parsedTokens.rt, signalRToken: parsedTokens.st };
    }
    return tokens;
}
export const getReferencesSelectOptionByType = (references: Reference[],type: string,labelMode?: "value" | "desc" | "valueAndDesc") =>{
    let options: SelectOption[] = [];
    references.filter(c=>c.type === type).sort((o: Reference) => o.orderby ?? 0).forEach((dataItem: Reference) => {
        let option: SelectOption = { value: dataItem.id.toString().replaceAll(",",""), label: dataItem.value }
        switch (labelMode) {
            case "desc": option.label = dataItem.text; break;
            case "valueAndDesc": option.label = (dataItem.value + " - " + dataItem.text); break;
            default: option.label = dataItem.value; break;
        }
        options.push(option);
    });
    return options;
} 

export const forceInputValue = (inputValue: string,setValue:any,inputRef?: any) => {
    setValue(inputValue??"");
    if(inputRef && inputRef.current)
        inputRef.current.value = inputValue??"";
}

export const toUTCMidnight = (date: Date) => {
    if (date instanceof Date === false)
        date = new Date(date);
        
    return moment.utc([date.getFullYear(), date.getMonth(), date.getDate()]).toDate();
}

export const toDateOnly = (date: Date) : string => {
    if (date instanceof Date === false)
        date = new Date(date);

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); 
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export const timeFromDate = (date: Date) => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

export const toLocalMidnight = (date: Date) => {
    if (date instanceof Date === false)
        date = new Date(date);
    date.setHours(0, 0, 0, 0);
    return date;
}

export const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
}

const isSameDate = (date1: Date, date2: Date): boolean => {
    return date1.getDate() === date2.getDate() && 
           date1.getMonth() === date2.getMonth() && 
           date1.getFullYear() === date2.getFullYear();
}

export const getCalendarTestId = (date: Date, selectedDate?: Date | null | string): string | undefined => {
    const isTodayDate = isToday(date);
    
    let isSelectedDate = false;
    if (selectedDate) {
        const selectedDateObj = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
        isSelectedDate = isSameDate(date, selectedDateObj);
    }
    
    if (isTodayDate && isSelectedDate) {
        return 'calendar-today calendar-selected';
    } else if (isTodayDate) {
        return 'calendar-today';
    } else if (isSelectedDate) {
        return 'calendar-selected';
    }
    
    return undefined;
}


export const referencesToSelectOptions = (references: Reference[], labelMode?: "value" | "desc" | "valueAndDesc", selectedItem?: string): SelectOption[] => {
    let options: SelectOption[] = [];
    references.sort((a: Reference, b: Reference) => (a.orderby ?? 0) - (b.orderby ?? 0)).forEach((dataItem: Reference) => {
        let option: SelectOption = { value: dataItem.id.toString().replaceAll(",",""), label: dataItem.value }
        switch (labelMode) {
            case "desc": option.label = dataItem.text; break;
            case "valueAndDesc": option.label = (dataItem.value + " - " + dataItem.text); break;
            default: option.label = dataItem.value; break;
        }
        if (selectedItem && option.value?.toString().trim() === selectedItem.trim()){
            option.selected = true;
        }
        options.push(option);
    });
    return options;
}

export const idAndNameToSelectOptions = (idAndNames: IdAndName[]): SelectOption[] => {
    return idAndNames
        .sort((a: IdAndName, b: IdAndName) => a.name.localeCompare(b.name))
        .map((idAndName: IdAndName) => ({
            value: idAndName.id.toString(),
            label: idAndName.name
        }));
};

export const arrayEquals = (array1: any[], array2: any[]): boolean => {
    return array1.length === array2.length && array1.every((value, index) => value === array2[index]);
}


export const getSafeString = (text: string | null | undefined, prefix: string | null = null, suffix: string | null = null): string => {
    return ((text??'').length === 0) ? '' : (prefix??'') + text! + (suffix??'');
}

export const getLocalTimeZoneAbbreviation = (date: Date | string) => {
    try {
        if (date instanceof Date)
            return date.toLocaleTimeString('en-us',{timeZoneName:'short'}).split(' ')[2];

        const convertedDate = moment(date).toDate();
        return convertedDate.toLocaleTimeString('en-us',{timeZoneName:'short'}).split(' ')[2];        
    } catch {
        return '';
    }
}

export const getFormattedDate = (date: Date | string) => {
    date = moment.utc(date).local().toDate();
    return `${date.getMonth() + 1}/${date.getDate()}/${date.getUTCFullYear()}`
}

export const getFormattedCurrentDate = () => {
    var currentDate = new Date();

    var month: number | string = currentDate.getMonth() + 1;
    var day: number | string = currentDate.getDate();
    var year: number | string  = currentDate.getFullYear();

    // Pad sigle-digit month and day with leading zeros if needed
    month = month < 10 ? '0' + month : month;
    day = day < 10 ? '0' + day : day;

    // Concatenate the components into the desired date format (YYYY-MM-DD)
    var formattedCurrentDate = year + '-' + month + '-' + day;
    return formattedCurrentDate;
}

export const compareDates = (date1: string, date2: string) => {
    // Parse the input strings into Date objects
    const d1 = new Date(date1);
    const d2 = new Date(date2);

    // Compare the dates
    if (d1 < d2) {
        return "LEFT";
    } else if (d1 > d2) {
        return "RIGHT";
    } else {
        return "EQUAL";
    }
}

export const getSeperator = (num: number): string => {
    return "&nbsp".repeat(num) + "|" + "&nbsp".repeat(num);
}

export const isInclude = (array: string[] | null, element: string): boolean => {
    return !array ? false: array.includes(element);
}

export const equal_string = (src: string, dst: string) => {
    return src.trim().toLowerCase() === dst.trim().toLowerCase();
}


export const omitFromObject = (obj: { [key: string]: any }, props: string[]): { [key: string]: any } => {
    const result: { [key: string]: any } = { ...obj };
    for (const key in obj) {
        if (props.includes(key)) {
            delete result[key];
        }
    }
    return result;
}

export const isEmptyObject = (value: any): boolean => {
    if (!value) {
        return true;
    }
    if (Array.isArray(value) || typeof value === 'string' || typeof value.splice === 'function') {
        return !value.length;
    }
    if (typeof value === 'object') {
        for (const key in value) {
            if (!isEmptyObject(Object.prototype.hasOwnProperty.call(value, key))) {
                return false;
            }
        }
        return true;
    }   
    return false;
}

/**
 * Helper function to build a standard date range string from the date range.
 * @param startDate Begin of the interval
 * @param endDate End of the interval
 * @returns String representing date range in format MM/DD/YY-MM/DD/YY
 */
export function createDateRange(startDate: Date, endDate: Date) {
    const formattedStartDate = moment(startDate).format("MM/DD/YY")
    const formattedEndDate = moment(endDate).format("MM/DD/YY")
    return `${formattedStartDate}-${formattedEndDate}`
}


/**
 * Helper function for saving static and non-sensitive data retrieved from api into localStorage. 
 * For example References, CPTCodes, Vital Ranges etc.
 * Do not use localStorage to save sensitive or evolutive data
 * @param endpoint The GET api endpoint
 * @param localStorageKey The local storage key, use constants to store this key. 
 * @param apiService The api service extending form CommonApi used to trigger the call to the endpoint
 * @returns Array of objects fron either endpoint or localStorage.
 */
export async function getDataFromEndpointOrLocalStorage<T>(endpoint: string, localStorageKey: string, apiService: CommonApi, throwOnError = false): Promise<Array<T>> {
    const localStorageData = localStorage.getItem(localStorageKey);
    if (localStorageData !== null) {
        // If the data is in local storage, return it immediately
        const result = JSON.parse(localStorageData) as T[];
        if (result && result.length > 0) {
            return result;
        }
        else {
            /*
                When the data cannot be retrieved, a possible error might occurred during the first call, 
                remove the data from localStorage and then continue to trigger a new call to the references endpoint
            */
            localStorage.removeItem(localStorageKey);
        }
    }
    // If the data is not in local storage, fetch it from the endpoint
    try {
        const response = await apiService.get(endpoint);
        const responseData = response.data as T[];
        // Store the fetched data in local storage for future use
        localStorage.setItem(localStorageKey, JSON.stringify(responseData));
        return responseData;
    }
    catch (error) {
        if (throwOnError) {
            throw error;
        }

        console.error(`Failed to fetch data from endpoint "${endpoint}":`, error);
        return [];
    }
}


export const getQuestionnairesBySection = (encounterQuestionnaires: Questionnaire[]): Record<string, Record<string, any>> => {
    const result: Record<string, Record<string, any>> = {};
    for (const questionnaire of encounterQuestionnaires) {
        const { category, question, answer } = questionnaire;
    
        if (!result[category]) {
            result[category] = {};
        }
    
        // Check if the question already exists and convert to an array if there are multiple answers
        if (result[category][question]) {
            if (!Array.isArray(result[category][question])) {
                result[category][question] = [result[category][question]];
            }
            result[category][question].push(answer);
        } else {
            result[category][question] = answer;
        }
    }
    return result;
}

export const getQuestionBodyFromSection = (
    data: any,
    category: string,
    encounterId: string,
    replaceAll: boolean = true,
): QuestionniareRequest => {
    const body: QuestionniareRequest = {
        encounterId: encounterId,
        replaceAll,
        progressNoteQuestionnaireRequests: []
    };

    Object.entries(data).forEach((element) => {
        const [question, answer] = element;

        if (typeof answer === "string") {
            body.progressNoteQuestionnaireRequests.push({
                category,
                question,
                answer,
            });
        } else if (answer === null || (Array.isArray(answer) && answer.length === 0)) {
            body.progressNoteQuestionnaireRequests.push({
                category,
                question,
            });
        } else {
            (answer as string[]).forEach((value) => {
                body.progressNoteQuestionnaireRequests.push({
                    category,
                    question,
                    answer: value
                });
            });
        }
    })

    return body;
}

/**
 * This helper function is used for sorting a list of SelectOption objects, with ability to prioritize those that match a certain phrase.
 * @param weightedPhrase An optional phrase that can be passed in that should be priortized when sorting.
 * @returns A callback that sorts a list of SelectOption objects.
 */
export const sortSelectOption = (weightedPhrase?: string) => {
    return (a: SelectOption, b: SelectOption) => {
        const a_label = (a.label ?? '').toLowerCase()
        const b_label = (b.label ?? '').toLowerCase()
        if (weightedPhrase) {
            const phrase_lower = weightedPhrase.toLowerCase()
            if (a_label === phrase_lower) {
                return -9999
            } else if (b_label === phrase_lower) {
                return 9999
            }
        }
        if (a_label < b_label) {
            return -1
        } else if (b_label < a_label) {
            return 1
        }
        return 0
    }
}

export const calculatePercentage = (value: number, total: number) => {
    if (value === 0) {
        return 0;
    }
    else {
        return Number(((value * 100) / total).toFixed(2));
    }
}

export const getTimeSpentList = (maxVal: number = 15) => {
    return [...new Array(maxVal)].map((_, index) => `${index + 1} min`);
}

export const getTotalTimeSpentList = (maxVal: number = 12) => {
    let array = [...new Array(maxVal)].map((_, index) => `${(index + 1) * 10} min`);
    array.unshift("<10 min");
    return array;
}

export const getTimeFromTimeSpent = (timeSpent: string): number => {
    return timeSpent && typeof timeSpent === 'string' ? Number(timeSpent.split(" ")[0]) : 0;
}

export const keyValuePairsToRecord = (keyValuePairs: KeyValuePair[]): Record<string, number> => {
    const result: Record<string, number> = {};
  
    if (keyValuePairs && Array.isArray(keyValuePairs)) {
        keyValuePairs.forEach((pair) => {
          result[pair.key] = parseInt(pair.value);
        });
    }
    return result;
}

export const keyValuePairsToFloatRecord = (keyValuePairs: KeyValuePair[]): Record<string, number> => {
    const result: Record<string, number> = {};
  
    if (keyValuePairs && Array.isArray(keyValuePairs)) {
        keyValuePairs.forEach((pair) => {
          result[pair.key] = parseFloat(pair.value);
        });
    }
    return result;
}

export const clearObject = (data: any) => {
    Object.keys(data).forEach((key) => {
        if (data[key] && typeof data[key] === 'object') {
            clearObject(data[key]);
        } else {
            data[key] = '';
        }        
    });
}

export function getEnumValueFromSession<E>(
    sessionVariable: string,
    enumType: E
  ): E | null {
    const storedValue = sessionStorage.getItem(sessionVariable);
  
    // Parse the stored value as a number
    const storedNumber = storedValue ? parseInt(storedValue, 10) : null;
  
    // @ts-ignore
    if (storedNumber !== null && Object.values(enumType).includes(storedNumber)) {        
      // @ts-ignore
      return storedNumber as E;
    } else {
      return null;
    }
}

export function generateUUID(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.floor(Math.random() * 16);
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}


export const isUUID = (id:string):boolean => {
    return !!id.toLowerCase().match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
}

export const arrayNewTemplatesTypeId = [
    config.TEMPLATES.ANNUAL.typeId,
    config.TEMPLATES.CHRONIC.typeId,
    config.TEMPLATES.BIOPSYCHOSOCIAL_ASSESSMENT.typeId,
    config.TEMPLATES.LCSW.typeId,
    config.TEMPLATES.LCSW_THERAPY_SERVICES.typeId,
    config.TEMPLATES.BAWMS.typeId,
    config.TEMPLATES.BHPWMS.typeId,
    config.TEMPLATES.CHARGE_CAPTURE.typeId,
    config.TEMPLATES.DEPRESSION.typeId,
    config.TEMPLATES.WOUND_CARE.typeId,
    config.TEMPLATES.SPECTRUM_WOUND_CARE.typeId,
    config.TEMPLATES.PSYCHOLOGY.typeId,
    config.TEMPLATES.PSYCHOLOGY_SPECTRUM.typeId,
    config.TEMPLATES.PSYCHIATRY.typeId,
    config.TEMPLATES.THRIVE_PSYCHIATRY.typeId,
    config.TEMPLATES.THRIVE_PSYCHIATRY_ADMISSION.typeId,
    config.TEMPLATES.THRIVE_PSYCHOLOGY.typeId,
    config.TEMPLATES.THRIVE_PSYCHOLOGY_ADMISSION.typeId,
    config.TEMPLATES.THRIVE_PSYCHOLOGY_CAPACITY.typeId,
    config.TEMPLATES.PSYCHOLOGY_ADMISSION_INTAKE.typeId,
    config.TEMPLATES.PSYCHOLOGY_CAPACITY.typeId,
    config.TEMPLATES.REHAB.typeId,
    config.TEMPLATES.COGNITIVE.typeId,
    config.TEMPLATES.TCM.typeId,
    config.TEMPLATES.ENCOUNTER.typeId,
    config.TEMPLATES.SOAP.typeId,
    config.TEMPLATES.ON_CALL.typeId,
    config.TEMPLATES.DISCHARGE_SUMMARY.typeId,
    config.TEMPLATES.PSYCH_PROVIDER.typeId,
    config.TEMPLATES.BAWOMS.typeId,
    config.TEMPLATES.BAWMS_SPECTRUM.typeId,
    config.TEMPLATES.CHRONIC_CONDITION.typeId,
    config.TEMPLATES.UNSTRUCTURED_ON_CALL.typeId,
    config.TEMPLATES.HOME_HEALTH.typeId,
    config.TEMPLATES.MENTAL_BPS.typeId,
    config.TEMPLATES.MENTAL_WEEKLY.typeId,
    config.TEMPLATES.FAMILY_THERAPY.typeId,
    config.TEMPLATES.CRISIS.typeId,
    config.TEMPLATES.RESPIRATORY.typeId,
    config.TEMPLATES.GROUP_THERAPY.typeId,
    config.TEMPLATES.PMR_PAIN_CONSULT.typeId,
    config.TEMPLATES.SNF_SUBSEQUENT_VISIT.typeId,
    config.TEMPLATES.PAIN_MANAGEMENT_CONSULT.typeId,
    config.TEMPLATES.READMIT_RTA.typeId,
    config.TEMPLATES.ALF_INITIAL_EVAL.typeId,
    config.TEMPLATES.LTC_SUBSEQUENT.typeId,
    config.TEMPLATES.ALF_SUBSEQUENT.typeId,
    config.TEMPLATES.PHYSICIAN_VISIT.typeId,
];
export const psychIds = [config.TEMPLATES.PSYCHOLOGY.id, config.TEMPLATES.PSYCHIATRY.id, config.TEMPLATES.PSYCHOLOGY_ADMISSION_INTAKE.id, config.TEMPLATES.PSYCHOLOGY_CAPACITY.id, 
    config.TEMPLATES.PSYCHOLOGY_SPECTRUM.id, config.TEMPLATES.THRIVE_PSYCHIATRY.id, config.TEMPLATES.THRIVE_PSYCHOLOGY.id, config.TEMPLATES.THRIVE_PSYCHOLOGY_ADMISSION.id, config.TEMPLATES.THRIVE_PSYCHOLOGY_CAPACITY.id]
/**
 * Get the first element that does not appear in array A.
 * @param a The array to compare with
 * @param b The array to find the extra element
 * @returns The string value of the extra element in array B.
 */
export const getExtraElement = (a: string[], b: string[]) => {
    const aSet = new Set()
    a.forEach(el => {
        aSet.add(el)
    })
    for (const el of b) {
        if (!aSet.has(el)) {
            return el
        }
    }
    return ""
}
    
export const isNewTemplates = (encounter: Encounter) => {
    return arrayNewTemplatesTypeId.includes(String(encounter.encounterTypeRefId));
}

export const collectNonEmptyKeys = (record: Record<string, string>): string[] => {
    const nonEmptyKeys: string[] = [];
    for (const key in record) {
        if (record.hasOwnProperty(key) && record[key].length > 0) {
            nonEmptyKeys.push(key);
        }
    }
    return nonEmptyKeys;
};

export const removeSubstringFromEnd = (str: string, substr: string) => {
    const index = str?.indexOf(substr);
    if (index !== -1) {
        return str?.substring(0, index);
    }
    return str;
}

export function convertMonthKeys(input: { [key: number]: number }): { [key: string]: number } {
    const output: { [key: string]: number } = {};
    
    for (const [key, value] of Object.entries(input)) {
        const numericKey = parseInt(key);
        const monthName = monthMap[numericKey];
        if (monthName) {
            output[monthName] = value;
        }
    }
    
    return output;
}

export function convertDateKeys(input: Record<string, number>): Record<string, number> {
    const output: Record<string, number> = {};

    for (const [key, value] of Object.entries(input)) {
        const date = new Date(key);
        const formattedDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
        output[formattedDate] = value;
    }

    return output;
}

export function sortByPropASC<T>(prop: keyof T, ignoreCase: boolean = false) {
    return (a: T, b: T) => {
        let aValue = a[prop];
        let bValue = b[prop];

        if (ignoreCase && aValue != null && bValue != null && typeof aValue === 'string' && typeof bValue === 'string') {
            aValue = aValue.toUpperCase() as any;
            bValue = bValue.toUpperCase() as any;
        }

        if (aValue < bValue) {
            return -1;
        }
        if (aValue > bValue) {
            return 1;
        }
        return 0;
    };
}

export function sortByPropDESC<T>(prop: keyof T, ignoreCase: boolean = false) {
    return (a: T, b: T) => {
        let aValue = a[prop];
        let bValue = b[prop];

        if (ignoreCase && aValue != null && bValue != null && typeof aValue === 'string' && typeof bValue === 'string') {
            aValue = aValue.toLowerCase() as any;
            bValue = bValue.toLowerCase() as any;
        }
        if (aValue > bValue) {
            return -1;
        }
        if (aValue < bValue) {
            return 1;
        }
        return 0;
    };
}

export function getFirstDayOfMonth() {
    const date = new Date();
    date.setDate(1);
    return date;
}

export function getLocalTimeInISOFormat() {
    const now = new Date();
    return new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString();
}

export const isValidDate = (date: any): date is Date => {
    return date instanceof Date && !isNaN(date.getTime());
}

export const wait = (ms:number):Promise<void> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve()
        }, ms);
    })
}

export function truncateString(str: string, num: number) {
    if (str.length <= num) {
        return str;
    }
    return str.slice(0, num) + '...';
}

export function getDictionaryFromList<T extends Record<K, PropertyKey>, K extends keyof T>(list: T[], key: K, value: K) {
    return Object.fromEntries(list.map(el => [el[key], el[value]]))
}

export const buildSignatureDisplay = (fullName: string, npiNumber?: string | undefined | null) => {
    const npiSuffix = npiNumber ? `, (NPI# ${npiNumber})` : '';
    return `${fullName}${npiSuffix}`;
};

export const getExpirationDateMobileToken = (token: string) => {
    const decodedToken: any = decodeToken(token)
    const tokenDate = new Date(0);
    tokenDate.setUTCSeconds(decodedToken.exp);
    return tokenDate;
}
export const lowerFirstLetter = (value: string) => value.charAt(0).toLowerCase() + value.slice(1)
export const generateRecurringOptionsArray = (length: number) => Array.from({ length: length }, (_, i) => ({
    label: (i + 1).toString(),
    value: (i + 1).toString()
}));

export const isValidDateFormat = (dateText: string) => {

    const format1Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
    const format2Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{1,3}Z$/;

    if (format1Regex.test(dateText)) {
        return true;
    } else if (format2Regex.test(dateText)) {
        return true;
    }

    return false;
}

export const isValidJSONString = (str: string) => {
    if (/^[\],:{}\s]*$/.test(str.replace(/\\["\\\/bfnrtu]/g, '@').replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, ']').replace(/(?:^|:|,)(?:\s*\[)+/g, ''))) {
        return true;
    }else{
        return false;
    }
}

export function trimToMaxLength<T>(arr: T[], max: number): { updated: T[], removed: T[] } {
    const excess = arr.length - max;

    if (excess > 0) {
        const removed = arr.slice(0, excess);
        const updated = arr.slice(excess);
        return { updated, removed };
    }

    return { updated: [...arr], removed: [] };
}

export function uniqueByKey<T>(array: T[], property: keyof T): T[] {
    return array.filter((obj, index, self) =>
        index === self.findIndex(item => item[property] === obj[property])
    );
}

export const listToDictionaryByKey = <T, K extends keyof T>(list: T[], key: K) => {
    const dictionary: Record<Extract<T[K], PropertyKey>, T> = {} as Record<Extract<T[K], PropertyKey>, T>
    for (const el of list) {
        if (typeof el[key] !== "string" && typeof el[key] !== "number" && typeof el[key] !== "symbol") {
            throw new Error(
                `The value of property '${String(key)}' is not a valid object key.`
              )
        }
        dictionary[el[key] as Extract<T[K], PropertyKey>] = el
    }
    return dictionary
}

export const getFirstLetters = (targetString: string) => {
    return targetString.trim().split(" ").filter(word => word !== "").map(word => word[0]).join("")
}
export const isValidGuid = (guid: string): boolean => {
    const guidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    return guidRegex.test(guid);
};

export const isEmptyGuid = (guid: string): boolean => guid === guidEmpty;

export const unique = <T,>(arr: T[]) => Array.from(new Set<T>(arr));

export const formatFullName = (first: string = '', last: string = '', smallScreen = false) => {
    return `${last}, ${(smallScreen && first && first.length > 0) ? (first.substring(0, 1) + '.') : ((first))}`;
}

export const userFullNameSorter = (a: User, b: User) => formatFullName(a.firstname, a.lastname).localeCompare(formatFullName(b.firstname, b.lastname));

export const formatName = (first: string, last: string, smallScreen?: boolean) => {
    if(smallScreen == null) {
        smallScreen = isSmallScreen;
    }
    return `${last}, ${(smallScreen && first && first.length > 0) ? (first.substring(0, 1) + '.') : ((first ?? ''))}`;
}

export const formatTime = (minutes: number) => {
    return new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', hour12: false, }).format(new Date(2000, 1, 1, 0, minutes));
}

export function getLookupFromList<T extends Record<K, PropertyKey>, K extends keyof T>(list: T[], key: K) {
    return Object.fromEntries(list.map(el => [el[key], el]))
}

export function pccEnabled(orgDataSources: OrganizationDataSourceResponse[], facilityId?: string | null) {
    return orgDataSources.some(x => x.facilityId === facilityId && x.threeLeggedEnabled === true
        && x.dataSource === DATASOURCE_PCC)
}

export function isPCCDatasource(orgDataSources: OrganizationDataSourceResponse[], facilityId?: string | null) {
    return orgDataSources.some(x => x.facilityId === facilityId && x.dataSource === DATASOURCE_PCC)
}

export const areArraysEqualUnordered = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();
    return sortedA.every((val, index) => val === sortedB[index]);
}

export const parseDate = (s: string|null) => {
    if (!s) return new Date();
    const result = new Date(s);
    if (isNaN(result.getTime())) return new Date();
    else return result;
}

export async function GetEncounterTypesMapping(): Promise<EncounterTypesMapping[]> {
    let references = await getReferenceService().GetReferencesByTypeName(configData.REFERENCE_TYPES.ENCOUNTERTYPE);
    return getEncounterTypesMapping(references);
}

export const isLoginExpired = (expireDate?: string | null): boolean => {
    if (!expireDate) return true;

    const exp = moment.utc(expireDate);
    if (!exp.isValid()) return true;

    return exp.isSameOrBefore(moment.utc());
}

const getEncounterTypesMapping = (references: Reference[]): EncounterTypesMapping[] => {
    return references.map((ref: Reference) => ({
        id: ref.parentid,
        typeId: ref.id
    } as EncounterTypesMapping)
);
}

export const readWithTimeout = (reader: ReadableStreamDefaultReader<Uint8Array>, signal?: AbortSignal, timeoutMs = 10000): Promise<ReadableStreamDefaultReadResult<Uint8Array>> => {
    return new Promise<ReadableStreamDefaultReadResult<Uint8Array>>(async (resolve, reject) => {
        let timeoutId: ReturnType<typeof setTimeout> | null = null;
        const onAbort = () => {
            cleanup();
            reject(new DOMException("Aborted", "AbortError"));
        }
        const cleanup = () => {
            if (timeoutId !== null) {
                clearTimeout(timeoutId);
            }
            signal?.removeEventListener("abort", onAbort)
        }
        signal?.addEventListener("abort", onAbort)
        timeoutId = setTimeout(() => {
            cleanup();
            reject(new Error("Stream read timeout"));
        }, timeoutMs);
        try {
            const resultPromise = reader.read() as Promise<ReadableStreamDefaultReadResult<Uint8Array>>;
            const result = await resultPromise;
            cleanup();
            resolve(result);
        } catch (err) {
            cleanup();
            reject(err);
        }
    })
}

export const scrollToBottom = (elementId: string) => {
    const scrollElement = document.getElementById(elementId)
    if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight
    }
}
