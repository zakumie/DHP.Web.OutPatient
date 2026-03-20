import moment from "moment";
import { CommonDataLookupModel, DataLookupModel, DataLookupState } from 'services/DataLookupService';
import { EDataLookupStepKey } from "modules/dataLookup/types/steps";
import { NOT_MENTIONED } from "constants/globalConstants";

export function parseDataLookupResponse(response: CommonDataLookupModel[]): DataLookupModel {
    const data: DataLookupModel = {
        [EDataLookupStepKey.PatientHistory]: {
            family_history: [],
            social_history: {},
            surgical_history: []
        },
        [EDataLookupStepKey.Allergies]: [],
        [EDataLookupStepKey.Immunizations]: [],
        [EDataLookupStepKey.MedicalDevices]: [],
        [EDataLookupStepKey.HealthMaintenance]: [],
        [EDataLookupStepKey.ProblemList]: {
            acute: [],
            chronic: []
        }
    };

    for (const item of response) {
        const category = item.category.toLowerCase();
        const subCategory = item.subCategory.toLowerCase();

        // allign medicalDate
        const value = item.medicalDate;
        if (value && typeof value === 'string' && moment(value).isValid()) {
            item.medicalDate = moment.utc(value).format('MM/DD/YYYY');
        } else {
            item.medicalDate = NOT_MENTIONED
        }

        switch (category) {
            case "problem list":
                if (subCategory === "acute") {
                    data.problem_list.acute.push(item);
                } else if (subCategory === "chronic") {
                    data.problem_list.chronic.push(item);
                }
                break;

            case "family history":
                data.patient_history.family_history.push(item);
                break;

            case "surgical history":
                data.patient_history.surgical_history.push(item);
                break;

            case "social history":
                // sub categories
                if (!data.patient_history.social_history[subCategory]) {
                    data.patient_history.social_history[subCategory] = [];
                }
                data.patient_history.social_history[subCategory].push(item);
                break;

            case "allergies":
                data.allergies.push(item);
                break;

            case "immunizations":
                // filter out immunizations where medicalDate is not mentioned
                if(!item.medicalDate || item.medicalDate === NOT_MENTIONED) continue
                data.immunizations.push(item);
                break;

            case "medical devices":
                data.medical_devices.push(item);
                break;

            case "health maintenance":
                data.health_maintenance.push(item);
                break;

            default:
                console.warn(`Unhandled category: ${item.category}`);
                break;
        }
    }

    return data;
}

export function parseDataLookupResponseForEncounter(response: CommonDataLookupModel[]): DataLookupState {
    const data: DataLookupState = {
        family_history: { dataLookupIds: [], content: '', isDeleted: false },
        surgical_history: { dataLookupIds: [], content: '', isDeleted: false },
        social_history: { dataLookupIds: [], content: '', isDeleted: false },
    };

    const groupedByCategory: Record<string, Record<string, CommonDataLookupModel[]>> = {};

    for (const item of response) {
        // omit not imported
        if (!item.isImported) continue;

        const category = item.category.toLowerCase();
        const subCategory = item.subCategory.toLowerCase();

        if (!groupedByCategory[category]) groupedByCategory[category] = {};
        if (!groupedByCategory[category][subCategory]) groupedByCategory[category][subCategory] = [];
        groupedByCategory[category][subCategory].push(item);
    }

    if (groupedByCategory['family history']) {
        const items = Object.values(groupedByCategory['family history']).flat();
        data.family_history.content = items.map(i => i.content).join('\n');
        data.family_history.dataLookupIds = items.map(i => i.id);
        data.family_history.isDeleted = items.every(i => i.isDeleted);
    }

    if (groupedByCategory['surgical history']) {
        const items = Object.values(groupedByCategory['surgical history']).flat();
        data.surgical_history.content = items.map(i => {
            let date:string;
            if(moment(i.medicalDate).isValid()) {
                date = moment.utc(i.medicalDate).format('MM/DD/YYYY');
            } else {
                date = NOT_MENTIONED
            }
            return `${date}: ${i.content}`
        }).join('\n');
        data.surgical_history.dataLookupIds = items.map(i => i.id);
        data.surgical_history.isDeleted = items.every(i => i.isDeleted);
    }

    if (groupedByCategory['social history']) {
        const socialMap = groupedByCategory['social history'];
        const importedTextParts: string[] = [];

        Object.entries(socialMap).forEach(([subCategory, items]) => {
            const importedItems = items.filter(i => i.isImported);
            if (!importedItems.length) return;

            if(importedItems.every(i => i.isDeleted)) return;

            const subCategoryTitle = subCategory
                .split('_')
                .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' ');

            // Combine all imported contents
            const joinedContent = importedItems
                .map(i => i.content.trim())
                .filter(Boolean)
                .join(' ');

            importedTextParts.push(`${subCategoryTitle}:\n${joinedContent}`);

            data.social_history.dataLookupIds.push(...importedItems.map(i => i.id));

            // set isDeleted if all items are deleted
            const allItemsDeletedInThisCategory = importedItems.every(i => i.isDeleted);
            if (allItemsDeletedInThisCategory) {
                data.social_history.isDeleted = data.social_history.isDeleted || allItemsDeletedInThisCategory;
            }
        });

        data.social_history.content = importedTextParts.join('\n\n');
    }

    return data;
}

