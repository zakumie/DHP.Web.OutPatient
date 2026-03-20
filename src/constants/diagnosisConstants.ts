import { DiagnosisItem } from "../helpers/DiagnosisHelper";

export const DIAGNOSIS_KEY: string = 'diagnosis';

export const DiagnosisItems: DiagnosisItem[] = [
    {
        name : 'Symptoms',
        categories: [
            "SymptomOrSign"
        ],
        translation : 'Symptoms'
    },
    {
        name : 'Medications',
        categories: [
            "MedicationName"
        ],
        translation : 'Medications'
    },
    {
        name : 'Allergies',
        categories: [
            "Allergen"
        ],
        translation : 'Allergies'
    },
    {
        name : 'MedicalHistory',
        categories: [
            "Diagnosis"
        ],
        showICD10: true,        
        translation : 'Medical History'
    },
    {
        name : 'Surgeries',
        categories: [
            "TreatmentName"
        ],
        translation : 'Surgeries'
    },
]