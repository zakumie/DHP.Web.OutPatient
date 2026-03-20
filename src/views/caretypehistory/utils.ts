import configData from "config.json"
import { CareTypeHistoryItem } from "services/AdmissionService";

export const careTypeHashmap: Record<string, string> = {
    "LTC": configData.PATIENT_CARE_TYPES.LTC,
    "SNF": configData.PATIENT_CARE_TYPES.SNF,
    "ALF": configData.PATIENT_CARE_TYPES.ALF,
    "OUTPATIENT": configData.PATIENT_CARE_TYPES.OUTPATIENT,
    "ILF/Home": configData.PATIENT_CARE_TYPES.ILF,
    "LTAC": configData.PATIENT_CARE_TYPES.LTAC,
    "ICF": configData.PATIENT_CARE_TYPES.ICF,
    "GroupHome": configData.PATIENT_CARE_TYPES.GROUPHOME,
    "PRTC": configData.PATIENT_CARE_TYPES.PRTC
};

export const careTypeRefIdToLabelHashmap: Record<string, string> = {
    [configData.PATIENT_CARE_TYPES.LTC]: "LTC",
    [configData.PATIENT_CARE_TYPES.SNF]: "SNF",
    [configData.PATIENT_CARE_TYPES.ALF]: "ALF",
    [configData.PATIENT_CARE_TYPES.OUTPATIENT]: "OUTPATIENT",
    [configData.PATIENT_CARE_TYPES.ILF]: "ILF/Home",
    [configData.PATIENT_CARE_TYPES.LTAC]: "LTAC",
    [configData.PATIENT_CARE_TYPES.ICF]: "ICF",
    [configData.PATIENT_CARE_TYPES.GROUPHOME]: "GroupHome",
    [configData.PATIENT_CARE_TYPES.PRTC]: "PRTC"
}

export const filterCareTypeOption = (key: string, careTypeHistoryItems: (CareTypeHistoryItem | null)[]) => {
    let result = true
    careTypeHistoryItems.forEach(item => {
        if (item) {
            result = result && Number(careTypeHashmap[key]) !== item.careTypeRefId
        }
    })
    return result
}

export const sortCareTypeHistoryItem = (a: CareTypeHistoryItem, b: CareTypeHistoryItem) => new Date(b.effectiveFromDate).getTime() - new Date(a.effectiveFromDate).getTime()