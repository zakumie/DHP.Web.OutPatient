export enum AssessmentCodeType {
    CPT = 1566,
    ICD10 = 1567,
    Cosign = 3743,
}

export enum CPTCodes {
    CPT_99483 = "99483",
}

export enum RefModifierCode {
    SignificantEandM = "25", // Significant, separately identifiable evaluation and management service by the same physician or other qualified health care professional on the same day of the procedure or other service
    PreventativeService = "33",
    BilateralProcedure = "50",
    Unilateral = "52",
    PostoperativeManagement = "55", // For postoperative manage with any procedure code, and the only diagnosis is V58.32
    DistinctProcedureService = "59",
    SynchronousTelemedicine = "95", // Synchronous telemedicine service rendered via a real-time interactive audio and video telecommunications system
    PrincipalPhysicianOfRecord = "AI",
    LeftHandSecondDigit = "F1",
    LeftHandThirdDigit = "F2",
    LeftHandFourthDigit = "F3",
    LeftHandFifthDigit = "F4",
    RightHandThumb = "F5",
    RightHandSecondDigit = "F6",
    RightHandThirdDigit = "F7",
    RightHandFourthDigit = "F8",
    RightHandFifthDigit = "F9",
    LeftHandThumb = "FA",
    AsynchronousTelecommunications = "GQ", // Modifier Signifying: via asynchronous telecommunications system
    TelePsychProcedure = "GT", // User with tele psych procedure codes only: G0406, G0407, G0425, G0426, G0427. Only the place of service 31 can be used
    HospiceAttendingPhysician = "GV",
    NonAttendingPhysicianNoRelatedIllness = "GW",
    Left = "LT",
    OneClassAFinding = "Q7",
    TwoClassBFindings = "Q8",
    OneClassBTwoClassCFindings = "Q9",
    Right = "RT",
    NursePractitionerMedicaid = "SA", // When a patient is seen by a Nurse Practitioner in CT and NJ and the patient has Medicaid as their primary insurance. (For any procedure code)
    LeftFootSecondDigit = "T1",
    LeftFootThirdDigit = "T2",
    LeftFootFourthDigit = "T3",
    LeftFootFifthDigit = "T4",
    RightFootGreatToe = "T5",
    RightFootSecondDigit = "T6",
    RightFootThirdDigit = "T7",
    RightFootFourthDigit = "T8",
    RightFootFifthDigit = "T9",
    LeftFootGreatToe = "TA"
}

export type Modifier = {
    assessmentCodeId: string;
    modifierCode: string; // RefModifierCode;
    note: string | null;
    status: string | null;
}

export interface AssessmentCodeDeleteRequest {
    code: string;
    codeTypeRefId: AssessmentCodeType;
}

export interface AssessmentCodeUpdateNoteRequest {
    code: string;
    codeTypeRefId: AssessmentCodeType;
    note: string | null;
    displayOrder: number;
    noteSourceId?: string;
}

export interface AssessmentCodeUpdateUnitRequest {
    code: string;
    codeTypeRefId: AssessmentCodeType;
    unit?: number | null;
}

export interface AssessmentCodeAddModifierRequest {
    code: string;
    modifier: Modifier;
}

export interface AssessmentCodeRemoveModifierRequest {
    code: string;
    modifierCode: string;
}

export interface AssessmentCode {
    displayOption?: number | null;
    encounterId: string;
    code: string;
    codeTypeRefId: AssessmentCodeType;
    note: string | null;
    displayOrder: number;
    description: string | null;
    id?: string;
    status?: string | null;
    noteSourceId?: string;
    providerFirstName?: string;
    providerLastName?: string;
    isPrimary?: boolean | null;
    unit?: number | null;
    nonRemovable?: boolean;
    modifiers?: Modifier[] | null;
    invalidPrimary?: boolean;
    createdDate?: Date | null;
    cqmOptionId?: string | null;
};

export interface PriorAssessmentCodeResponse extends AssessmentCode {
    dos: Date
}

export const codeSortComparer = (a: AssessmentCode, b: AssessmentCode) =>
    (a.displayOrder > b.displayOrder) ? 1 : ((b.displayOrder > a.displayOrder) ? -1 : 0);
