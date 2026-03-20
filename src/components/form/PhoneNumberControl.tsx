import { CFormFloating, CFormLabel, CFormFeedback } from '@coreui/react-pro';
import { t } from 'i18next';
import InputMask from 'react-input-mask';

interface PhoneNumberControlProps  extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string, 
    inputRef?: any,
    floating?: boolean,
    feedbackText?: string
    inputClassName?: string
}

const PhoneNumberControl: React.FC<PhoneNumberControlProps> = ({ value, 
                                     id, 
                                     name,
                                     disabled = false, 
                                     required = false, 
                                     floating = true,
                                     label, 
                                     placeholder,
                                     inputRef,
                                     feedbackText,
                                     inputClassName,
                                     onChange}) => {

    let inputMaskElement = <InputMask name={name} ref={inputRef} className={`form-control ${inputClassName}`} disabled={disabled} id={id} placeholder={placeholder ?? t('global.labels.mobilephonenumber')} mask="+1(999)999-9999" pattern="[+]1[(][0-9]{3}[)][0-9]{3}-[0-9]{4}$" alwaysShowMask={false}
    value={value} onChange={onChange}
    required={required}
/>
    return ( (floating) ?
        <>        
            <CFormFloating className="mb-3">
                {inputMaskElement}
                <CFormLabel htmlFor={id}>{label ?? t('global.labels.mobilephonenumber')} {!!required ? <span>*</span> : null}</CFormLabel>
                <CFormFeedback invalid>{feedbackText ?? t('global.labels.mobilephonenumberrequired')}</CFormFeedback>
            </CFormFloating>
        </>
        : <>
                {(label) ? <CFormLabel htmlFor={id}>{label} {!!required ? <span>*</span> : null}</CFormLabel> : null}
                {inputMaskElement}
        </>
    );
}

export default PhoneNumberControl;