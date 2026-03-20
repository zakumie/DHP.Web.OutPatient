import { EDataLookupStepKey, TDataLookupStep } from '../types/steps';

export const steps: TDataLookupStep[] = [
    { key: EDataLookupStepKey.ProblemList, title: "Problem list" },
    { key: EDataLookupStepKey.PatientHistory, title: "Patient history"},
    { key: EDataLookupStepKey.Allergies, title: "Allergies" },
    { key: EDataLookupStepKey.Immunizations, title: "Immunizations" },
    { key: EDataLookupStepKey.MedicalDevices, title: "Medical devices" },
    { key: EDataLookupStepKey.HealthMaintenance, title: "Health maintenance" }
];
