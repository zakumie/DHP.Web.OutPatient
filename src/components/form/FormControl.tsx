import React from 'react';
import { CFormLabel, CFormInput, CFormFloating, CFormFeedback } from "@coreui/react-pro";
import InputMask from 'react-input-mask';

import { InputType, AutoComplete } from "../../constants/enums";

export interface FormControlProps extends React.InputHTMLAttributes<HTMLInputElement> {
    inputId: string,
    inputLabel: string,
    inputType?: "text" | "password" | "email" | "number" | "color",
    inputRequired?: boolean,
    defaultValue?: string,
    minLength?: number,
    maxLength?: number,
    placeholder?: string | undefined,
    disabled?: boolean,
    readOnly?:boolean,
    inputAutoFocus?: boolean,
    inputClassName?: string,
    feedBackText?: string,
    inputRef?: any,
    mask?: string,
    pattern?: string,
    keyphrase?: string,
    floating?: boolean,
    invalid?: boolean,
    labelClassName?: string,
    onChangeEvent?: React.ChangeEventHandler<HTMLInputElement> | undefined,
    onMouseEnter?: React.MouseEventHandler<HTMLInputElement> | undefined,
    onMouseLeave?: React.MouseEventHandler<HTMLInputElement> | undefined,
    onFocusEvent?: () => void,
    onChange?: React.ChangeEventHandler<HTMLInputElement>,
    onBlur?: React.FocusEventHandler<HTMLInputElement>,
    name?: string,
}

const FormControl = React.forwardRef<HTMLInputElement, FormControlProps>(({
    inputId,
    inputLabel,
    name,
    inputType = InputType.text,
    inputRequired,
    defaultValue,
    minLength = 0,
    maxLength = 128,
    placeholder,
    disabled = false,
    readOnly = false,
    inputClassName,
    inputAutoFocus = false,
    feedBackText,
    inputRef,
    mask,
    pattern,
    keyphrase,
    floating = true,
    invalid = false,
    labelClassName,
    onChangeEvent,
    onMouseEnter,
    onMouseLeave,
    onFocusEvent,
    onChange,
    onBlur,
}, ref) => {

    const placeholderText = `${placeholder ?? inputLabel}${inputRequired ? " *" : ""}`
    const labelText = `${inputLabel}${inputRequired ? " *" : ""}`

    return (
        floating ?
        <CFormFloating>
            {
                (mask) ? 
                <InputMask 
                    name={name} 
                    ref={inputRef} 
                    onMouseEnter={onMouseEnter} 
                    onMouseLeave={onMouseLeave}  
                    className={inputClassName} 
                    autoComplete={AutoComplete.off} 
                    placeholder={placeholderText}  
                    onChange={onChangeEvent} 
                    id={inputId} 
                    required={inputRequired} 
                    value={defaultValue} 
                    mask={mask} 
                    pattern={pattern}  
                    alwaysShowMask={false} 
                    disabled={disabled}
                /> : 
                <CFormInput 
                    name={name} 
                    ref={ref}
                    className={inputClassName} 
                    autoComplete={inputType === InputType.password ? AutoComplete.newPassword : AutoComplete.off}
                    autoFocus={inputAutoFocus}
                    placeholder={placeholderText}
                    maxLength={maxLength}
                    minLength={minLength}
                    type={inputType} 
                    onChange={onChangeEvent || onChange}
                    onBlur={onBlur}
                    id={inputId}
                    data-keyphrase={keyphrase}
                    required={inputRequired} 
                    value={defaultValue} 
                    readOnly={readOnly} 
                    disabled={disabled}
                    onFocus={onFocusEvent}
                    invalid={invalid}
                />
            }
            <CFormLabel className={labelClassName} htmlFor={inputId} >{labelText}</CFormLabel>
            {(feedBackText !== undefined && feedBackText.length > 0) ? <CFormFeedback invalid>{feedBackText}</CFormFeedback> : null}
        </CFormFloating> :
        <div className="form-group">
            {(inputLabel !== '') ? <CFormLabel htmlFor={inputId} >{labelText}</CFormLabel> : null}
            {
                (mask) ?
                <InputMask 
                    name={name} 
                    ref={inputRef} 
                    onMouseEnter={onMouseEnter} 
                    onMouseLeave={onMouseLeave}  
                    className={inputClassName} 
                    autoComplete={AutoComplete.off}
                    placeholder={placeholderText}  
                    onChange={onChangeEvent} 
                    id={inputId} 
                    required={inputRequired} 
                    value={defaultValue} 
                    mask={mask} 
                    pattern={pattern}  
                    alwaysShowMask={false} 
                    disabled={disabled}
                /> :
                <input 
                    ref={inputRef} 
                    className={inputClassName} 
                    autoComplete={inputType === InputType.password ? AutoComplete.newPassword : AutoComplete.off}
                    placeholder={placeholderText} 
                    maxLength={maxLength} 
                    minLength={minLength} 
                    type={inputType}
                    onChange={onChangeEvent} 
                    id={inputId} 
                    required={inputRequired} 
                    value={defaultValue} 
                    readOnly={readOnly} 
                    disabled={disabled} 
                />
            }
        </div>
    )

});

export default FormControl;