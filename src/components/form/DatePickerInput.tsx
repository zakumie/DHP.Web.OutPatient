import React from 'react';
import { CFormFeedback } from "@coreui/react-pro";
import { useTranslation } from "react-i18next";
import { TextField } from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { PickersDay } from '@mui/x-date-pickers/PickersDay';
import { getCalendarTestId } from 'helpers/GlobalHelper';

interface DatePickerInputProps {
    inputId?: string;
    inputLabel?: string;
    inputRequired?: boolean;
    value: Date | null;
    onChange: (newValue: Date | null) => void;
    inputClassName?: string;
    labelClassName?: string;
    invalid?: boolean;
    feedBackText?: string;
    name?: string;
    minDate?: Date;
    maxDate?: Date;
    disabled?: boolean;
    onBlur?: React.FocusEventHandler<HTMLInputElement>;
    includeTime?: boolean;
    useDefaultStyling?: boolean;
}

const DatePickerInput = React.forwardRef<HTMLSelectElement, DatePickerInputProps>(({
    inputId,
    inputLabel,
    inputRequired = false,
    value,
    onChange,
    inputClassName = '',
    labelClassName = '',
    invalid = false,
    feedBackText,
    name,
    minDate,
    maxDate,
    disabled = false,
    onBlur,
    includeTime = false,
    useDefaultStyling = false
}, ref) => {
  const shouldShowLabel = inputLabel !== undefined && inputLabel !== '';
  const labelText = shouldShowLabel ? inputLabel + (inputRequired ? " *" : "") : '';
  const finalClassName = useDefaultStyling ? undefined : (inputClassName ? `custom-datepicker-input rmdp-input ${inputClassName}` : 'custom-datepicker-input rmdp-input');
  
  return (    
    <>
        {shouldShowLabel && (
            <label className={`${labelClassName} input-title-color form-label mb-1`} htmlFor={inputId}>
                {labelText}
            </label>
        )}
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            { includeTime ?
                <DateTimePicker
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    minDateTime={minDate}
                    maxDateTime={maxDate}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            {...(inputId && { id: inputId })}
                            required={inputRequired}
                            name={name}
                            error={invalid}
                            size="small"
                            {...(finalClassName && { className: finalClassName })}
                            onBlur={onBlur}
                            InputProps={{
                                ...params.InputProps,
                                endAdornment: params.InputProps?.endAdornment ? 
                                    React.cloneElement(params.InputProps.endAdornment as React.ReactElement, {
                                        children: React.cloneElement(
                                            (params.InputProps.endAdornment as React.ReactElement).props.children,
                                            { 'data-test-id': 'calendar-button' }
                                        )
                                    }) : null
                            }}
                        />
                    )}
                    renderDay={(day, _value, DayComponentProps) => (
                        <PickersDay
                            {...DayComponentProps}
                            data-test-id={getCalendarTestId(day, value)}
                        />
                    )}
                />
            :
                <DatePicker
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    minDate={minDate}
                    maxDate={maxDate}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            {...(inputId && { id: inputId })}
                            required={inputRequired}
                            name={name}
                            error={invalid}
                            size="small"
                            {...(finalClassName && { className: finalClassName })}
                            onBlur={onBlur}
                            InputProps={{
                                ...params.InputProps,
                                endAdornment: params.InputProps?.endAdornment ? 
                                    React.cloneElement(params.InputProps.endAdornment as React.ReactElement, {
                                        children: React.cloneElement(
                                            (params.InputProps.endAdornment as React.ReactElement).props.children,
                                            { 'data-test-id': 'calendar-button' }
                                        )
                                    }) : null
                            }}
                        />
                    )}
                    renderDay={(day, _value, DayComponentProps) => (
                        <PickersDay
                            {...DayComponentProps}
                            data-test-id={getCalendarTestId(day, value)}
                        />
                    )}
                />
            }
        </LocalizationProvider>
        {
            (invalid && feedBackText !== undefined && feedBackText.length > 0) ? <CFormFeedback invalid className="message-error">{feedBackText}</CFormFeedback> : null
        }
    </>
  )
});

export default DatePickerInput;