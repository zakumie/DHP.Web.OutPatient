export enum EDataLookupStepKey {
    ProblemList = "problem_list",
    PatientHistory = "patient_history",
    Allergies = "allergies",
    Immunizations = "immunizations",
    MedicalDevices = "medical_devices",
    HealthMaintenance = "health_maintenance",
}

export type DataLookupStepConfigMapper = {
    [K in EDataLookupStepKey]: {
        key: K;
        title: string;
    };
};

export type TDataLookupStep = DataLookupStepConfigMapper[EDataLookupStepKey];
