import { CFormLabel, CFormTextarea, CFormFloating, CFormFeedback } from "@coreui/react-pro";
interface FormControlProps
  extends React.InputHTMLAttributes<
  HTMLInputElement
  > {
  inputId: string,
  inputLabel: string,
  inputRequired?: boolean,
  defaultValue?: string,
  minLength?: number,
  maxLength?: number,
  placeholder?: string | undefined,
  disabled?: boolean,
  readOnly?:boolean,
  inputClassName?: string,
  feedBackText?: string,
  inputRef?: any,
  onChangeEvent?: React.ChangeEventHandler<HTMLTextAreaElement> | undefined
  onKeyPress?: any,
  attributes?: any
}

const TextAreaControl: React.FC<FormControlProps> = ({
  inputId,
  inputLabel,
  inputRequired,
  defaultValue,
  minLength = 0,
  maxLength = 128,
  placeholder,
  disabled = false,
  readOnly = false,
  inputClassName,
  feedBackText,
  inputRef,
  onChangeEvent,
  onKeyPress,
  attributes
}) => {
  let placeholderText = (placeholder ?? inputLabel) + (inputRequired ? " *" : "");
  let labelText = inputLabel + (inputRequired ? " *" : "");
  return (
    <CFormFloating className="mb-3">
      <CFormTextarea ref={inputRef} readOnly={readOnly} required={inputRequired} className={inputClassName} autoComplete="false" placeholder={placeholderText} maxLength={maxLength} minLength={minLength}  onChange={onChangeEvent} onKeyPress={onKeyPress} id={inputId} value={defaultValue} disabled={disabled} {...attributes}/>
      <CFormLabel htmlFor={inputId} >{labelText}</CFormLabel>
        {(feedBackText !== undefined && feedBackText.length > 0) ? <CFormFeedback invalid>{feedBackText}</CFormFeedback> : null}
    </CFormFloating>
  )
}

export default TextAreaControl;