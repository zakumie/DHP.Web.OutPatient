export interface TestIncidentPreset {
    label: string;
    callFromNumber: string;
    patientName: string;
    patientRoomNumber: string;
    patientBedNumber: string;
    incidentSummary: string;
    callbackName: string;
    callbackNumber: string;
    callbackExtension: string;
}

export const TEST_INCIDENT_PRESETS: TestIncidentPreset[] = [
    {
        label: 'Patient A',
        callFromNumber: '5551000001',
        patientName: 'James Thompson',
        patientRoomNumber: '204',
        patientBedNumber: 'A',
        incidentSummary: 'Patient complaining of severe chest pain radiating to left arm. Onset 30 minutes ago.',
        callbackName: 'Nancy Johnson',
        callbackNumber: '5551000010',
        callbackExtension: '142',
    },
    {
        label: 'Patient B',
        callFromNumber: '5552000002',
        patientName: 'Maria Garcia',
        patientRoomNumber: '318',
        patientBedNumber: 'B',
        incidentSummary: 'Post-op patient with elevated temperature of 102.4°F. Wound site showing signs of redness.',
        callbackName: 'Robert Williams',
        callbackNumber: '5552000020',
        callbackExtension: '',
    },
    {
        label: 'Patient C',
        callFromNumber: '5553000003',
        patientName: 'David Lee',
        patientRoomNumber: '112',
        patientBedNumber: 'C',
        incidentSummary: 'Patient experiencing acute shortness of breath and oxygen saturation dropped to 88%.',
        callbackName: 'Sarah Mitchell',
        callbackNumber: '5553000030',
        callbackExtension: '305',
    },
];
