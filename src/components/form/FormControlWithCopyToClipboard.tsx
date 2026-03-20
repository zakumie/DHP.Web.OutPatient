import { useContext } from 'react';
import { t } from "i18next";
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import { CTooltip, CCol, CRow } from '@coreui/react-pro';
import { GlobalContext } from "../../contexts/GlobalContext";
import { Severity } from "../notifications/GeneralSnackBar";
import FormControl, { FormControlProps } from './FormControl';

const FormControlWithCopyToClipboard = (props:FormControlProps) => {
  const globalInfo = useContext(GlobalContext)
  const onCopy = async () => {

    if(!props.defaultValue) {
      globalInfo?.setSeverityType(Severity.Error);
      globalInfo?.setNotificationMessage(t('global.notification.copiedfailed'));
      return;
    }
    
    try {
      await navigator.clipboard.writeText(props.defaultValue);
      globalInfo?.setSeverityType(Severity.Success)
      globalInfo?.setNotificationMessage(t('global.notification.copiedsuccess'))
    } catch (error) {
      globalInfo?.setSeverityType(Severity.Error);
      globalInfo?.setNotificationMessage(t('global.notification.copiedfailed'));
    }
  }
  return (
    <CRow>
      <CCol md={12} className='copy-to-clipboard-field-wrapper'>
        <FormControl {...props} />
        <div className='copy-to-clipboard-icon'>
          <CTooltip content={t('global.labels.copytoclipboard')} placement="top">
            <ContentCopyOutlinedIcon
              style={{ cursor: "pointer", color: "#1483b3" }}
              onClick={onCopy}
              fontSize='small'
            />
          </CTooltip>
        </div>
      </CCol>
    </CRow>
  )
}

export default FormControlWithCopyToClipboard;