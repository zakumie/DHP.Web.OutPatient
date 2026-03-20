import { FormEvent, ChangeEvent } from 'react';
import { t } from 'i18next';

// styling
import { CButton, CCol, CForm, CLoadingButton, CModal, CModalBody, CRow, CFormFeedback } from '@coreui/react-pro';
import { TextareaAutosize } from "@mui/material";

// types / interfaces
import { TMacroLevel } from '../../../services/UserService';

// components
import FormControl from '../../../components/form/FormControl';
import { ModalFooter } from '../../../components/modals/ModalFooter';
import { ModalHeader } from '../../../components/modals/ModalHeader';
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";

// helpers
import { IdentityError } from '../../../helpers/ErrorsHelper';

// constants
import { MACRO_KEY_MAX_LENGTH, MACRO_VALUE_MAX_LENGTH } from "../../../constants/globalConstants";

interface IMacroModalCreateProps {
  visible: boolean,
  onClose: () => void,
  onSubmit: (event: FormEvent<HTMLFormElement> | any) => void,
  isLoading: boolean,
  macroLevel: TMacroLevel,
  macroKey: string,
  macroValue: string,
  onChangeMacroKey: (key: string) => void,
  onChangeMacroValue: (value: string) => void,
  errors: IdentityError[]
  validationErrors: Record<string, string>
}

const MacroModalCreate = ({
  visible,
  onClose,
  onSubmit,
  isLoading,
  macroLevel,
  macroKey,
  macroValue,
  onChangeMacroKey,
  onChangeMacroValue,
  errors,
  validationErrors,
}:IMacroModalCreateProps) => {
  return (
    <CModal portal size="xl" alignment="center" backdrop="static" visible={visible} onClose={onClose}>
      <ModalHeader titleCode='macro.modals.newmacrotitle'/>
      <CForm className="row g-3 needs-validation mx-0" onSubmit={onSubmit}>
          <CModalBody className="form-body">
              <CRow>
                <CCol md={6}>
                  <span>{t('macro.labels.macrolevel')}</span>
                  <p>{macroLevel}</p>
                </CCol>
                <CCol md={6}>
                  <FormControl
                    defaultValue={macroKey}
                    inputClassName="app-form-input"
                    maxLength={MACRO_KEY_MAX_LENGTH}
                    inputId="inputMacroKey"
                    inputRequired
                    inputLabel={t('macro.labels.macrokey')}
                    onChangeEvent={(e: ChangeEvent<HTMLInputElement>) => onChangeMacroKey(e.target.value.replace(/[^\w\s]|_/gi, ""))}
                    feedBackText={validationErrors.macroKey}
                  />
                </CCol>
              </CRow>
              <CRow className='mt-3'>
                  <CCol md={12}>
                    <span>{t('macro.labels.macrovalue')}</span>
                    <TextareaAutosize
                      required
                      id='inputMacroValue'
                      className='app-form-input'
                      minRows={4}
                      defaultValue={macroValue}
                      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChangeMacroValue(e.target.value)}
                      maxLength={MACRO_VALUE_MAX_LENGTH}
                      style={{width: '100%'}}
                    />
                    {(validationErrors.macroValue !== undefined && validationErrors.macroValue.length > 0) ? (
                      <CFormFeedback invalid>{validationErrors.macroValue}</CFormFeedback>
                    )  : null}
                  </CCol>
              </CRow>
              <CRow className="mt-3">
                  <CCol>
                      <ErrorAlertsContainer errors={errors} />
                  </CCol>
              </CRow>
          </CModalBody>
          <ModalFooter>
              <>
                  <CButton className="app-cancel-btn me-2" onClick={onClose}>
                      {t('global.buttons.text.close')}
                  </CButton>
                  <CLoadingButton 
                      className="btn-main ms-2" 
                      type="submit"
                      disabled={isLoading}
                      loading={isLoading}
                  >
                      {t('global.buttons.text.submit')}
                  </CLoadingButton>
              </>
          </ModalFooter>
      </CForm>
  </CModal>
  )
}

export default MacroModalCreate