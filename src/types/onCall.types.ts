export enum OnCallProviderStatus {
    Notified = 'Notified',
    Viewed = 'Viewed',
    Responded = 'Responded',
    Closed = 'Closed',
    Acknowledged = 'Acknowledged',
    Spam = 'Spam',
}

export interface ScheduledProviderStatus {
    effectiveAt: string;
    status: OnCallProviderStatus;
}

/**
 * Priority order for provider notification statuses.
 * Lower number = higher priority.
 */
export const STATUS_PRIORITY: Record<OnCallProviderStatus, number> = {
    [OnCallProviderStatus.Closed]: 0,
    [OnCallProviderStatus.Responded]: 1,
    [OnCallProviderStatus.Spam]: 2,
    [OnCallProviderStatus.Acknowledged]: 3,
    [OnCallProviderStatus.Viewed]: 4,
    [OnCallProviderStatus.Notified]: 5,
};

export type TimelineVariant = 'vertical' | 'horizontal';
export type StatusSortOrder = 'asc' | 'desc';

export const ESCALATION_AFTER_MINUTES_OPTIONS = [3, 5, 10, 15, 20, 30] as const;
export const ESCALATION_AFTER_TRIES_OPTIONS = [1, 2, 3, 4, 5] as const;

export type EscalationAfterMinutesOption = typeof ESCALATION_AFTER_MINUTES_OPTIONS[number];
export type EscalationAfterTriesOption = typeof ESCALATION_AFTER_TRIES_OPTIONS[number];

export enum DayOfWeekRefId {
    Monday = 3973,
    Tuesday = 3974,
    Wednesday = 3975,
    Thursday = 3976,
    Friday = 3977,
    Saturday = 3978,
    Sunday = 3979,
}

export const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

export type DayName = typeof DAYS_OF_WEEK[number];

export const DayNameToRefId: Record<DayName, DayOfWeekRefId> = {
    monday: DayOfWeekRefId.Monday,
    tuesday: DayOfWeekRefId.Tuesday,
    wednesday: DayOfWeekRefId.Wednesday,
    thursday: DayOfWeekRefId.Thursday,
    friday: DayOfWeekRefId.Friday,
    saturday: DayOfWeekRefId.Saturday,
    sunday: DayOfWeekRefId.Sunday,
};


export interface DaySchedule {
    isEnabled: boolean;
    is24Hour: boolean;
    fromTime: string;
    toTime: string;
}

export type WeeklySchedule = Record<DayName, DaySchedule>;

export interface OnCallSettings {
    phoneNumber: string;
    enableOnCall: boolean;
    enableCustomHours: boolean;
    schedule: WeeklySchedule;
    outsideHoursMessage: string;
    cutoffAlert: number;
    cutOffTime: string;
    scheduledProviderEscalationAfterMinutes: EscalationAfterMinutesOption;
    scheduledProviderEscalationAfterTries: EscalationAfterTriesOption;
    enableFirstProviderRenotification: boolean;
}

export interface DayScheduleResponse {
    dayOfWeekRefId: number;
    dayName: string;
    isEnabled: boolean;
    is24Hour: boolean;
    fromTime: string;
    toTime: string;
}

export interface OnCallConfigResponse {
    phoneNumber: string;
    enableOnCall: boolean;
    enableCustomHours: boolean;
    outsideHoursMessage: string;
    daySchedules: DayScheduleResponse[];
    cutoffAlert: number;
    cutoffTime: string;
    scheduledProviderEscalationAfterMinutes: EscalationAfterMinutesOption;
    scheduledProviderEscalationAfterTries: EscalationAfterTriesOption;
    enableFirstProviderRenotification: boolean;
}

export interface SaveOnCallConfigRequest {
    facilityId: string;
    phoneNumber: string;
    enableOnCall: boolean;
    enableCustomHours: boolean;
    outsideHoursMessage: string;
    daySchedules: {
        dayOfWeekRefId: number;
        isEnabled: boolean;
        is24Hour: boolean;
        fromTime: string;
        toTime: string;
    }[];
    cutoffAlert: number;
    cutoffTime: string;
    scheduledProviderEscalationAfterMinutes: EscalationAfterMinutesOption;
    scheduledProviderEscalationAfterTries: EscalationAfterTriesOption;
    enableFirstProviderRenotification: boolean;
}

export interface RequestPhoneNumberResponse {
    success: boolean;
    phoneNumber?: string;
    errorMessage?: string;
}
