import { useEffect, useState, useCallback } from "react";
import { CFormSwitch, CFormInput, CFormTextarea, CSpinner, CTooltip, CAlert } from "@coreui/react-pro";
import { t } from "i18next";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { TextField } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { OnCallConfigIcon } from "../../../components/icons/OnCallConfigIcon";
import { ConfirmModal } from "../../../components/modals/ConfirmModal";
import { useMultiState } from "../../../hooks/useMultiState";
import { useAlerts } from "../../../hooks/useAlert";
import { useService } from "contexts/ServicesContext";
import OrganizationService from "../../../services/OrganizationService";
import { parsePhoneNumber } from "../../../helpers/phone/parsePhoneNumber";
import {
    DayName, 
    DAYS_OF_WEEK, 
    OnCallSettings, 
    DaySchedule,
} from "../../../types/onCall.types";
import { getDefaultOnCallSettings, parseTimeString, formatTimeToString } from "./onCallHelpers";
import { ESCALATION_AFTER_MINUTES_OPTIONS, ESCALATION_AFTER_TRIES_OPTIONS } from "../../../types/onCall.types";
import styles from './OnCallTab.module.scss';
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import { range } from "utils/range";
import { LabelValuePair } from "types/common.types";
import { timeRangeOptions } from "utils/timeRange";

// Re-export for consumers
export type { OnCallSettings, DaySchedule };

interface OnCallTabProps {
    orgId: string | undefined;
    onSettingsChange: (settings: OnCallSettings) => void;
    onListRefresh?: () => Promise<void>;
    hasTimezone?: boolean;
    readOnly?: boolean;
}

const CUTOFF_TIME_OPTIONS: LabelValuePair<string>[] = timeRangeOptions()

const CUTOFF_TIME_ALERT_OPTIONS: LabelValuePair<number>[] = range(15, 60, 15, true).map(minutes => ({
    value: minutes,
    label: `${minutes} Minutes Before`
}));

const ESCALATION_MINUTES_OPTIONS: LabelValuePair<number>[] = ESCALATION_AFTER_MINUTES_OPTIONS.map(minutes => ({
    value: minutes,
    label: `${minutes} Minutes`
}));

const ESCALATION_TRIES_OPTIONS: LabelValuePair<number>[] = ESCALATION_AFTER_TRIES_OPTIONS.map(tries => ({
    value: tries,
    label: `${tries}`
}));

const OnCallTab = ({ orgId, onSettingsChange, onListRefresh, hasTimezone = true, readOnly = false }: OnCallTabProps) => {
    const organizationService = useService(OrganizationService);
    const { showWarning, showSuccess } = useAlerts();
    const [isLoading, setIsLoading] = useState(true);
    const [isRequestingNumber, setIsRequestingNumber] = useState(false);
    const [isReleasingNumber, setIsReleasingNumber] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [showRequestConfirm, setShowRequestConfirm] = useState(false);
    const [showReleaseConfirm, setShowReleaseConfirm] = useState(false);
    const canManageOnCallPhoneNumber = useCheckUserPermission("MANAGE_ON_CALL_PHONE_NUMBER");

    const initialSettings = getDefaultOnCallSettings();

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialSettings);

    const fetchOnCallSettings = useCallback(async () => {
        if (!orgId) {
            setIsLoading(false);
            return;
        }
        
        setIsLoading(true);
        setLoadError(null);
        
        try {
            const response = await organizationService.GetOnCallSettings(orgId);
            
            if (response) {
                handleMultipleChange(response);
            }
            // If no response, keep default settings (new facility without config)
        } catch (error) {
            console.error('Failed to load on-call settings:', error);
            setLoadError(t('facilitymanager.oncall.loaderror'));
        } finally {
            setIsLoading(false);
        }
    }, [orgId, organizationService, handleMultipleChange]);

    // Load settings on mount and when orgId changes
    useEffect(() => {
        fetchOnCallSettings();
    }, [fetchOnCallSettings]);

    // Notify parent of settings changes (only after loading is complete)
    useEffect(() => {
        if (!isLoading) {
            onSettingsChange(componentState);
        }
    }, [componentState, onSettingsChange, isLoading]);

    const handleRequestNumber = async () => {
        if (!orgId) return;

        setIsRequestingNumber(true);
        try {
            const response = await organizationService.RequestOnCallPhoneNumber(orgId);
            if (response.success && response.phoneNumber) {
                handleIndividualChange(response.phoneNumber, 'phoneNumber');
                showSuccess('Phone number purchased and saved successfully. You can now enable On-Call features for this facility.');
                if (onListRefresh) {
                    await onListRefresh();
                }
            } else {
                showWarning(response.errorMessage || 'Failed to request phone number');
            }
        } catch (error) {
            console.error('Error requesting phone number:', error);
            showWarning('Failed to request phone number');
        } finally {
            setIsRequestingNumber(false);
        }
    };

    const handleReleaseNumber = async () => {
        if (!orgId) return;

        setIsReleasingNumber(true);
        try {
            const response = await organizationService.ReleaseOnCallPhoneNumber(orgId);
            if (response.success) {
                handleMultipleChange({
                    phoneNumber: '',
                    enableOnCall: false,
                });
                showSuccess('Phone number released and removed from this facility. The change has been saved automatically.');
                if (onListRefresh) {
                    await onListRefresh();
                }
            } else {
                showWarning(response.errorMessage || 'Failed to release phone number');
            }
        } catch (error) {
            console.error('Error releasing phone number:', error);
            showWarning('Failed to release phone number');
        } finally {
            setIsReleasingNumber(false);
        }
    };

    const handleDayEnabledChange = (day: DayName, isEnabled: boolean) => {
        handleIndividualChange({
            ...componentState.schedule,
            [day]: { ...componentState.schedule[day], isEnabled },
        }, 'schedule');
    };

    const handleDay24HourChange = (day: DayName, is24Hour: boolean) => {
        handleIndividualChange({
            ...componentState.schedule,
            [day]: { ...componentState.schedule[day], is24Hour },
        }, 'schedule');
    };

    const handleTimeChange = (day: DayName, field: 'fromTime' | 'toTime', value: Date | null) => {
        handleIndividualChange({
            ...componentState.schedule,
            [day]: { ...componentState.schedule[day], [field]: formatTimeToString(value) },
        }, 'schedule');
    };

    const formatDayLabel = (day: DayName): string => day.charAt(0).toUpperCase() + day.slice(1);

    const renderDayRow = (day: DayName) => {
        const daySchedule = componentState.schedule[day];
        const { isEnabled, is24Hour } = daySchedule;
        const timeFieldsDisabled = readOnly || !componentState.enableCustomHours || !isEnabled || is24Hour;

        return (
            <div key={day} className={styles.dayRow}>
                <div className={styles.dayToggleSection}>
                    <CFormSwitch
                        id={`${day}-enabled`}
                        checked={isEnabled}
                        onChange={(e) => handleDayEnabledChange(day, e.target.checked)}
                        disabled={readOnly || !componentState.enableCustomHours}
                        className={styles.daySwitch}
                    />
                    <span className={`${styles.dayLabel} ${!isEnabled ? styles.dayLabelDisabled : ''}`}>
                        {formatDayLabel(day)}
                    </span>
                </div>
                
                <div className={styles.hrToggleSection}>
                    <CFormSwitch
                        id={`${day}-24hr`}
                        checked={is24Hour}
                        onChange={(e) => handleDay24HourChange(day, e.target.checked)}
                        disabled={readOnly || !componentState.enableCustomHours || !isEnabled}
                        className={styles.hrSwitch}
                    />
                    <span className={`${styles.hrLabel} ${(!isEnabled || !componentState.enableCustomHours) ? styles.hrLabelDisabled : ''}`}>
                        24hr
                    </span>
                </div>

                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <div className={`${styles.timeFieldsSection} ${timeFieldsDisabled ? styles.timeFieldsDisabled : ''}`}>
                        <div className={styles.timePickerWrapper}>
                            <TimePicker
                                value={parseTimeString(daySchedule.fromTime)}
                                onChange={(value) => handleTimeChange(day, 'fromTime', value)}
                                disabled={timeFieldsDisabled}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        size="small"
                                        className={styles.timePicker}
                                        InputProps={{
                                            ...params.InputProps,
                                            startAdornment: <span className={styles.timeLabel}>From</span>,
                                        }}
                                    />
                                )}
                            />
                        </div>
                        <div className={styles.timePickerWrapper}>
                            <TimePicker
                                value={parseTimeString(daySchedule.toTime)}
                                onChange={(value) => handleTimeChange(day, 'toTime', value)}
                                disabled={timeFieldsDisabled}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        size="small"
                                        className={styles.timePicker}
                                        InputProps={{
                                            ...params.InputProps,
                                            startAdornment: <span className={styles.timeLabel}>To</span>,
                                        }}
                                    />
                                )}
                            />
                        </div>
                    </div>
                </LocalizationProvider>
            </div>
        );
    };

    // Show loading spinner while fetching data
    if (isLoading) {
        return (
            <div className={styles.onCallTab}>
                <div className={styles.loadingContainer}>
                    <CSpinner color="primary" />
                </div>
            </div>
        );
    }

    // Show error message if loading failed
    if (loadError) {
        return (
            <div className={styles.onCallTab}>
                <div className={styles.errorContainer}>
                    <span className={styles.errorMessage}>{loadError}</span>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.onCallTab}>
            {/* Phone Number Section */}
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        {t('facilitymanager.oncall.phonenumber')}
                    </span>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.phonenumberdesc')}
                    </span>
                </div>
                <div className={styles.phoneControl}>
                    <div className={styles.inputHeader}>
                        <span className={styles.inputLabel}>
                            {t('facilitymanager.oncall.phonenumber')}
                        </span>
                        {!readOnly && (
                        canManageOnCallPhoneNumber ? componentState.phoneNumber ? (
                                <span 
                                    className={`${styles.removeLink} ${isReleasingNumber ? styles.disabledLink : ''}`}
                                    onClick={isReleasingNumber ? undefined : () => setShowReleaseConfirm(true)}
                                >
                                    {isReleasingNumber ? (
                                        <>
                                            <CSpinner size="sm" className={styles.buttonSpinner} />
                                            Releasing...
                                        </>
                                    ) : (
                                        'Remove'
                                    )}
                                </span>
                            ) : (
                                <span 
                                    className={`${styles.requestLink} ${isRequestingNumber ? styles.disabledLink : ''}`}
                                    onClick={isRequestingNumber ? undefined : () => setShowRequestConfirm(true)}
                                >
                                    {isRequestingNumber ? (
                                        <>
                                            <CSpinner size="sm" className={styles.buttonSpinner} />
                                            Requesting...
                                        </>
                                    ) : (
                                        'Request Number'
                                    )}
                                </span>
                            ) : null
                    )}
                    </div>
                    <div className={styles.phoneDisplay}>
                        {componentState.phoneNumber ?
                            parsePhoneNumber(componentState.phoneNumber)?.formatNational() || componentState.phoneNumber
                            : <span className={styles.phonePlaceholder}>(XXX) XXX-XXXX</span>
                        }
                    </div>
                </div>
            </div>

            {/* Enable On-Call Section */}
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        {t('facilitymanager.oncall.enableoncall')}
                    </span>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.enableoncalldesc')}
                    </span>
                </div>
                <div className={styles.toggleControl}>
                    <CFormSwitch
                        id="enableOnCall"
                        checked={componentState.enableOnCall}
                        onChange={(e) => handleIndividualChange(e.target.checked, 'enableOnCall')}
                        disabled={readOnly || !componentState.phoneNumber}
                    />
                    {!componentState.phoneNumber && (
                        <CTooltip
                            content={t('facilitymanager.oncall.phonerequired')}
                            placement="top"
                        >
                            <InfoOutlinedIcon className={styles.infoIcon} />
                        </CTooltip>
                    )}
                </div>
            </div>

            {/* Cutoff Time for Sign-Outs Section */ }
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        {t('facilitymanager.oncall.cutofftimesignouts')}
                    </span>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.cutofftimesignoutsdesc')}
                    </span>
                </div>
                <div className={styles.phoneControl}>
                    <span style={{ color: "#6B7A99", fontWeight: "600", fontSize: "10px" }}>
                        {t('facilitymanager.oncall.cutofftimesignoutslabel')}
                    </span>
                    <SelectDropdown value={componentState.cutOffTime} onChange={e => handleIndividualChange(e.target.value, 'cutOffTime')} disabled={readOnly}>
                        {
                            CUTOFF_TIME_OPTIONS.map(option => (
                                <option 
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))
                        }
                    </SelectDropdown>
                </div>
            </div>

            {/* Cutoff Time for Sign-Outs Section */ }
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        {t('facilitymanager.oncall.cutofftimealerts')}
                    </span>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.cutofftimealertsdesc')}
                    </span>
                </div>
                <div className={styles.phoneControl}>
                    <span style={{ color: "#6B7A99", fontWeight: "600", fontSize: "10px" }}>
                        {t('facilitymanager.oncall.cutofftimealertslabel')}
                    </span>
                    <SelectDropdown value={componentState.cutoffAlert} onChange={e => handleIndividualChange(Number(e.target.value), 'cutoffAlert')} disabled={readOnly}>
                        {
                            CUTOFF_TIME_ALERT_OPTIONS.map(option => (
                                <option 
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                    </SelectDropdown>
                </div>
            </div>

            {/* Scheduled Provider Defaults Section */}
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        {t('facilitymanager.oncall.scheduledproviderdefaults')}
                    </span>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.scheduledproviderdefaultsdesc')}
                    </span>
                </div>
                <div className={styles.phoneControl}>
                    <span style={{ color: "#6B7A99", fontWeight: "600", fontSize: "10px" }}>
                        {t('facilitymanager.oncall.escalateafterminutes')}
                    </span>
                    <SelectDropdown value={componentState.scheduledProviderEscalationAfterMinutes} onChange={e => handleIndividualChange(Number(e.target.value), 'scheduledProviderEscalationAfterMinutes')} disabled={readOnly}>
                        {
                            ESCALATION_MINUTES_OPTIONS.map(option => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                    </SelectDropdown>
                    <span style={{ color: "#6B7A99", fontWeight: "600", fontSize: "10px", marginTop: "8px" }}>
                        {t('facilitymanager.oncall.escalateaftertries')}
                    </span>
                    <SelectDropdown value={componentState.scheduledProviderEscalationAfterTries} onChange={e => handleIndividualChange(Number(e.target.value), 'scheduledProviderEscalationAfterTries')} disabled={readOnly}>
                        {
                            ESCALATION_TRIES_OPTIONS.map(option => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                    </SelectDropdown>
                </div>
            </div>

            {/* Re-notify First Provider on Escalation */}
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        Re-notify First Provider on Escalation
                    </span>
                    <span className={styles.settingDescription}>
                        When enabled, the first assigned provider is re-notified every time a subsequent provider is notified during escalation.
                    </span>
                </div>
                <div className={styles.toggleControl}>
                    <CFormSwitch
                        id="enableFirstProviderRenotification"
                        checked={componentState.enableFirstProviderRenotification}
                        onChange={(e) => handleIndividualChange(e.target.checked, 'enableFirstProviderRenotification')}
                        disabled={readOnly || !componentState.enableOnCall}
                    />
                </div>
            </div>

            {/* Enable Custom Hours Section */}
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <div className={styles.settingTitleWithIcon}>
                        <span className={styles.settingTitle}>
                            {t('facilitymanager.oncall.enablecustomhours')}
                        </span>
                        <OnCallConfigIcon isActive={componentState.enableCustomHours} size="medium" />
                    </div>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.enablecustomhoursdesc')}
                    </span>
                </div>
                <div className={styles.toggleControl}>
                    <CFormSwitch
                        id="enableCustomHours"
                        checked={componentState.enableCustomHours}
                        onChange={(e) => handleIndividualChange(e.target.checked, 'enableCustomHours')}
                        disabled={readOnly || !componentState.enableOnCall}
                    />
                </div>
            </div>

            {componentState.enableCustomHours && !hasTimezone && (
                <CAlert color="warning" className="mt-2 mb-2">
                    {t('facilitymanager.oncall.notimezonemessage')}
                </CAlert>
            )}

            {/* Custom Hours Schedule */}
                <div className={`${styles.scheduleContainer} ${!componentState.enableCustomHours ? styles.scheduleDisabled : ''}`}>
                    {/* Schedule Header Row */}
                    <div className={styles.scheduleHeader}>
                        <div className={styles.dayToggleSection} />
                        <div className={styles.hrToggleSection} />
                        <div className={styles.timeFieldsSection}>
                            <span className={styles.scheduleHeaderLabel}>
                                {t('facilitymanager.oncall.oncallhours')}
                            </span>
                        </div>
                    </div>
                    
                    {/* Day Rows */}
                    <div className={styles.scheduleSection}>
                        {DAYS_OF_WEEK.map(renderDayRow)}
                    </div>
                </div>

            {/* Outside On-Call Hours Message */}
            <div className={styles.settingRow}>
                <div className={styles.settingInfo}>
                    <span className={styles.settingTitle}>
                        {t('facilitymanager.oncall.outsidehours')}
                    </span>
                    <span className={styles.settingDescription}>
                        {t('facilitymanager.oncall.outsidehoursdesc')}
                    </span>
                </div>
                <div className={styles.messageControl}>
                    <span className={styles.inputLabel}>
                        {t('facilitymanager.oncall.forwardingmessage')}
                    </span>
                    <CFormTextarea
                        id="outsideHoursMessage"
                        className={styles.messageTextarea}
                        value={componentState.outsideHoursMessage}
                        onChange={(e) => handleIndividualChange(e.target.value, 'outsideHoursMessage')}
                        rows={3}
                        disabled={readOnly}
                    />
                </div>
            </div>

            {/* Request Phone Number Confirmation Modal */}
            <ConfirmModal
                visible={showRequestConfirm}
                handleVisible={setShowRequestConfirm}
                confirmTitle="Purchase Phone Number"
                confirmMessage="Are you sure you want to purchase a new phone number? This will provision and bill a new Twilio number for this facility."
                confirmFunction={() => {
                    setShowRequestConfirm(false);
                    handleRequestNumber();
                }}
                cancelLabel="Cancel"
                okLabel="Purchase"
            />

            {/* Release Phone Number Confirmation Modal */}
            <ConfirmModal
                visible={showReleaseConfirm}
                handleVisible={setShowReleaseConfirm}
                confirmTitle="Release Phone Number"
                confirmMessage="Are you sure you want to release this phone number? This action cannot be undone."
                confirmFunction={() => {
                    setShowReleaseConfirm(false);
                    handleReleaseNumber();
                }}
                cancelLabel="Cancel"
                okLabel="Release"
            />
        </div>
    );
};

export default OnCallTab;