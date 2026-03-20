import { 
    DayName,
    DayNameToRefId,
    DaySchedule, 
    DayScheduleResponse,
    OnCallSettings,
    OnCallConfigResponse,
    SaveOnCallConfigRequest,
} from '../../../types/onCall.types';

// ============================================================================
// Time conversion helpers (for TimePicker components)
// ============================================================================

export const parseTimeString = (timeStr: string | null | undefined): Date | null => {
    if (!timeStr) return null;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
};

export const formatTimeToString = (date: Date | null): string => {
    if (!date) return "00:00:00";
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}:00`;
};

// ============================================================================
// Default values
// ============================================================================

export const getDefaultDaySchedule = (isWeekend: boolean): DaySchedule => ({
    isEnabled: !isWeekend,
    is24Hour: false,
    fromTime: "08:00:00",
    toTime: "17:00:00",
});

export const getDefaultOnCallSettings = (): OnCallSettings => ({
    phoneNumber: "",
    enableOnCall: false,
    enableCustomHours: false,
    schedule: {
        monday: getDefaultDaySchedule(false),
        tuesday: getDefaultDaySchedule(false),
        wednesday: getDefaultDaySchedule(false),
        thursday: getDefaultDaySchedule(false),
        friday: getDefaultDaySchedule(false),
        saturday: getDefaultDaySchedule(true),
        sunday: getDefaultDaySchedule(true),
    },
    outsideHoursMessage: "",
    cutoffAlert: 30,
    cutOffTime: "08:00:00",
    scheduledProviderEscalationAfterMinutes: 5,
    scheduledProviderEscalationAfterTries: 1,
    enableFirstProviderRenotification: false,
});

// ============================================================================
// Backend Response ↔ OnCallSettings conversion
// ============================================================================

/**
 * Converts backend response (array-based schedule) to OnCallSettings (object-based schedule)
 */
export const convertResponseToSettings = (response: OnCallConfigResponse): OnCallSettings => {
    const defaults = getDefaultOnCallSettings();
    const schedule = { ...defaults.schedule };
    
    response.daySchedules.forEach((day: DayScheduleResponse) => {
        const dayName = day.dayName.toLowerCase() as DayName;
        schedule[dayName] = {
            isEnabled: day.isEnabled,
            is24Hour: day.is24Hour,
            fromTime: day.fromTime || defaults.schedule[dayName].fromTime,
            toTime: day.toTime || defaults.schedule[dayName].toTime,
        };
    });
    
    return {
        phoneNumber: response.phoneNumber || "",
        enableOnCall: response.enableOnCall,
        enableCustomHours: response.enableCustomHours,
        schedule,
        outsideHoursMessage: response.outsideHoursMessage || "",
        cutoffAlert: response.cutoffAlert || 30,
        cutOffTime: response.cutoffTime || "08:00:00",
        scheduledProviderEscalationAfterMinutes: response.scheduledProviderEscalationAfterMinutes ?? 5,
        scheduledProviderEscalationAfterTries: response.scheduledProviderEscalationAfterTries ?? 1,
        enableFirstProviderRenotification: response.enableFirstProviderRenotification,
    };
};

/**
 * Converts OnCallSettings to backend request format (for saving)
 */
export const convertSettingsToRequest = (facilityId: string, settings: OnCallSettings): SaveOnCallConfigRequest => ({
    facilityId,
    phoneNumber: settings.phoneNumber,
    enableOnCall: settings.enableOnCall,
    enableCustomHours: settings.enableCustomHours,
    outsideHoursMessage: settings.outsideHoursMessage,
    daySchedules: Object.entries(settings.schedule).map(([dayName, schedule]) => ({
        dayOfWeekRefId: DayNameToRefId[dayName as DayName],
        isEnabled: schedule.isEnabled,
        is24Hour: schedule.is24Hour,
        fromTime: schedule.fromTime,
        toTime: schedule.toTime,
    })),
    cutoffAlert: settings.cutoffAlert,
    cutoffTime: settings.cutOffTime,
    scheduledProviderEscalationAfterMinutes: settings.scheduledProviderEscalationAfterMinutes,
    scheduledProviderEscalationAfterTries: settings.scheduledProviderEscalationAfterTries,
    enableFirstProviderRenotification: settings.enableFirstProviderRenotification,
});
