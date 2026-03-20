import { CFormCheck, CFormFeedback, CFormFloating } from "@coreui/react-pro";
import { useTranslation } from "react-i18next";


interface RadioControlProps {
  name: string,
  required?: boolean,
  defaultValue?: string,
  disabled?: boolean,
  checked?: boolean,
  onChangeEventYes?: React.ChangeEventHandler<HTMLInputElement> | undefined,
  onChangeEventNo?: React.ChangeEventHandler<HTMLInputElement> | undefined,
  feedBackText?: string
}

const YesNoRadioControl: React.FC<RadioControlProps> = ({ name, required, defaultValue, disabled, checked, onChangeEventYes, onChangeEventNo, feedBackText }) => {
  const { t } = useTranslation();
  return (
    <CFormFloating className="mb-3">      
      <CFormCheck type="radio" name={name} id={`${name}_Yes`} label={t('global.labels.yes')} value="yes" onChange={onChangeEventYes} required={required}
        defaultValue={defaultValue} disabled={disabled} checked={checked !== undefined && checked} />   
      <CFormCheck type="radio" name={name} id={`${name}_No`} label={t('global.labels.no')} value="no" onChange={onChangeEventNo} required={required}
        defaultValue={defaultValue} disabled={disabled} checked={checked !== undefined && checked === false} />
      {
        (feedBackText !== undefined && feedBackText.length > 0) ? <CFormFeedback invalid>{feedBackText}</CFormFeedback> : null
      }
    </CFormFloating>
  )
}      

export default YesNoRadioControl;