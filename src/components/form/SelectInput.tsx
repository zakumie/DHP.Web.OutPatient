import React from 'react';
import { CFormSelect, CFormFeedback } from "@coreui/react-pro";
import { useTranslation } from "react-i18next";

export type SelectOption = {
    disabled?: boolean;
    label?: string;
    value?: string;
    selected?: boolean;
};

interface SelectInputProps
  extends React.InputHTMLAttributes<HTMLSelectElement> {
  inputId: string,
  inputLabel: string,
  inputRequired?: boolean,
  defaultValue?: string | number,
  disabled?: boolean,
  options?: SelectOption[] | string[];
  onChangeEvent?: React.ChangeEventHandler<HTMLSelectElement> | undefined,
  feedBackText?: string,
  populateDefaultSelectText?: boolean,
  defaultSelectText?: string,
  inputClassName?: string,
  labelClassName?: string,
  invalid?: boolean
  onChange?: React.ChangeEventHandler<HTMLSelectElement>,
  onBlur?: React.FocusEventHandler<HTMLSelectElement>,
  name?: string,
}

const SelectInput = React.forwardRef<HTMLSelectElement, SelectInputProps>(({
  inputId,
  inputLabel,
  inputRequired = false,
  defaultValue,
  options,
  defaultSelectText,
  disabled = false,
  onChangeEvent,
  feedBackText,
  populateDefaultSelectText = true,
  inputClassName,
  labelClassName,
  invalid = false,
  onChange,
  onBlur,
  name,
}, ref) => {
  const { t } = useTranslation();
  let labelText = inputLabel + (inputRequired ? " *" : "");
  return (    
    <>
        <label className={`${labelClassName} form-label mb-1 input-title-color`} htmlFor={inputId} >{labelText}</label>
        <CFormSelect
            className={`${inputClassName} rmdp-input`}
            onChange={onChangeEvent || onChange}
            id={inputId}
            required={inputRequired}
            value={defaultValue}
            disabled={disabled}
            name={name}
            ref={ref}
            onBlur={onBlur}
            invalid={invalid}
        >
        {(populateDefaultSelectText) ? <option value=''>{defaultSelectText ? defaultSelectText : t('global.multiselect.placeholder')}</option> : null}
        {options?.map((item:any, index: number) =>{
          return <option key={index} value={item.value}>{item.label}</option>
        })}
      </CFormSelect>
      {
        (invalid && feedBackText !== undefined && feedBackText.length > 0) ? <CFormFeedback invalid className="message-error">{feedBackText}</CFormFeedback> : null
      }
    </>
  )
});

export default SelectInput;