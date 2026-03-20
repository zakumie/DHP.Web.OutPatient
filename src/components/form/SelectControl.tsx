import React from 'react';
import { CFormLabel, CFormFloating, CFormSelect, CFormFeedback } from "@coreui/react-pro";
import { useTranslation } from "react-i18next";

export type SelectOption = {
    disabled?: boolean;
    label?: string;
    value?: string;
    selected?: boolean;
};

interface SelectControlProps
  extends React.InputHTMLAttributes<HTMLSelectElement> {
  inputId: string,
  inputLabel: string,
  inputRequired?: boolean,
  defaultValue?: string | number,
  placeholder?: string | undefined,
  disabled?: boolean,
  options?: SelectOption[] | string[];
  onChangeEvent?: React.ChangeEventHandler<HTMLSelectElement> | undefined,
  feedBackText?: string,
  populateDefaultSelectText?: boolean,
  defaultSelectText?: string,
  inputClassName?: string,
  labelClassName?: string,
  noMargin?: boolean,
  selectSize?: "sm" | "lg",
  invalid?: boolean
  onChange?: React.ChangeEventHandler<HTMLSelectElement>,
  onBlur?: React.FocusEventHandler<HTMLSelectElement>,
  name?: string,
}

const SelectControl = React.forwardRef<HTMLSelectElement, SelectControlProps>(({
  inputId,
  inputLabel,
  inputRequired,
  defaultValue,
  placeholder,
  options,
  defaultSelectText,
  disabled = false,
  onChangeEvent,
  feedBackText,
  populateDefaultSelectText = true,
  inputClassName,
  labelClassName,
  noMargin,
  selectSize,
  invalid = false,
  onChange,
  onBlur,
  name,
}, ref) => {
  const { t } = useTranslation();
  let placeholderText = (placeholder ?? inputLabel) + (inputRequired ? " *" : "");
  let labelText = inputLabel + (inputRequired ? " *" : "");
  return (    
    <CFormFloating className={noMargin ? "" : "mb-3"}>      
      <CFormSelect
          placeholder={placeholderText}
          className={inputClassName}
          onChange={onChangeEvent || onChange}
          size={selectSize}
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
      <CFormLabel className={labelClassName} htmlFor={inputId} >{labelText}</CFormLabel>
      {
        (feedBackText !== undefined && feedBackText.length > 0) ? <CFormFeedback invalid>{feedBackText}</CFormFeedback> : null
      }
    </CFormFloating>
  )
});

export default SelectControl;