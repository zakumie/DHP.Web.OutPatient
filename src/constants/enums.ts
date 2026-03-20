export enum AppointmentEventType {
    'Appointment',
    'Notification'
}

export enum EncounterDisplayType {
    'PlusButton',
    'Button',
    'Image',
    'Hyperlink',
    'Ellipsis'
}

export enum AdmissionDisplayType {
    'Button',
    'Link'
}

export enum HIEDisplayType {
    'Button',
    'Image'
}

export enum NotificationStatus {
    Open = 1550,
    Scheduled = 1551,
    Closed = 1552,
    Cleared = 1553
}

export enum NotificationResultedEntityReferenceType {
    Encounter = 1545,
    SignProgressNote = 1546
}

export enum CQMDefinitionType {
    Inclusion = 1,
    Exclusion = 2
}

export enum PatientListFilter {    
    Stable = '0',
    Urgent = '1',
    Critical = '2',
    MyOrganization = 'MyOrganization',
    CardiologyConsult = '13863c3e-73df-49e8-b141-49ae02b345a3',
    NephrologyConsult = 'f6697616-ec89-4adb-950b-6a3c25089281',
    WoundCareConsult = '5878a155-9431-43fc-8f5b-61243c129bb3',
    PsychConsult = '1c6c9d1f-4d1e-48c5-b723-9baef3531bec',
    Discharged = 'Discharged',
    CCM = 'CCM',
    Readmissions = '2ba0b2a2-be90-46dc-9af8-832bb6d8c8b8',
    AntibioticUsage = 'b259e3d9-5b8b-4a8d-8aa4-d3ad0d52787a',
    PsychotropicPrescription = 'dcc143a3-6e75-47b9-8e72-32a102429603',
    OpioidPrescription = '43c94d70-1b83-496e-b751-7737bffed9a5',
    WeightGain = 'c40a0b5a-4fe1-4d5d-8c3b-b9e979081519',
    AbnormalLabs = '8e6e45eb-aad5-46f8-92d0-b9f01dc25843',    
    Anticoagulants = '40fbe077-d9c9-4e28-b805-02e99fc373f4',
    EntireFacilityCensus = 'EntireFacilityCensus'
}

export enum InputType {
    text = "text",
    password = "password",
    email = "email",
    number = "number"
}


export enum AutoComplete {
    off = "off",
    newPassword = "new-password"
}

export enum PatientListType {
    Normal = "Normal",
    CCM = "CCM"
}

export enum PatientMatchedSourceType {
    AddPatient,
    CopyProgressNoteFromPatient,
    ImportPatient
}

export enum OrgTypeRefId {
    ManagementCompany = 208,
    MedicalFacility = 209,
    Pharmacy = 210,
    PhysicianServices = 1297,
    SubSpecialtyServices = 2954,
    AccountableCareOrganization = 3700,
    HQN = 3746
}

export enum CommunicationTypeRefId {
    HomePhone = 14,
    WorkPhone = 15,
    MobilePhone = 16,
    Email = 17
}

export enum InsuranceCommunicationType {
    CUSTOMER_SERVICE = 1364,
    PREAUTHORIZATION = 1365,
    PROVIDER_SERVICE = 1366,
    EMAIL = 17
}

// Appointment Scheduling
export enum RecurrenceType {
    Daily,
    Weekly,
    Monthly
}

export enum DayOfWeek {
    Sunday,
    Monday,
    Tuesday,
    Wednesday,
    Thursday,
    Friday,
    Saturday
}

export enum ConfigLevelEnum {
    Providers = 1,
    States = 2,
    Organizations = 3
}

export enum ReviewTypeEnum {
    CoSigning = 1,
    Review = 2
}

export enum CosignFrequencyRefEnum {
    Weekly = 3744,
    Monthly = 3745
}

export enum ClientSource {
    Web = 3838,
    PatientMobile = 3839,
    ProviderMobile = 3840
}

export enum MobilePlatform {
    IOS = 3862,
    ANDROID = 3863
}

export enum RoleBillableType {
    Physician = 3864,
    APP = 3865,
    LCSW = 3946,
    Scribe = 3866,
    MA = 3867,
    Other = 3868
}

export enum AcademyCategoryRefId {
    TotalProvider = -1,
    Clinical = 3760,
    Training = 3761,
    Onboarding = 3762
}

export enum ProviderChatView {
  PATIENT_CHART = 'patient-chart',
  CHAT = 'chat',
  PATIENT_DETAIL = 'patient-detail'
}

export enum ProviderChatType {
    CHAT = 0,
    TOPIC = 1,
    STICKY_NOTE = 2
}