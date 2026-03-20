import { FormEvent, memo, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { t } from 'i18next';
import { CButton } from '@coreui/react-pro';

import UserService, { IMacro, TMacroLevel } from '../../services/UserService';

import { Severity } from '../../components/notifications/GeneralSnackBar';
import MacroModal from './modals/MacroModalCreate';

import { useMultiState } from '../../hooks/useMultiState';
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { IdentityError } from '../../helpers/ErrorsHelper';

import { RootState } from '../../reducers'

interface ICreateMacroProps {
    fetchMacros: () => Promise<void>
    level: TMacroLevel
}

const CreateMacro = ({fetchMacros, level}: ICreateMacroProps) => {
    const globalInfo = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);

    const initialNewMacro = useMemo(() => {
      return {
        visible: false,
        macroKey: "",
        macroValue: "",
        isLoading: false,
        errors: [] as IdentityError[],
        validationErrors: {} as Record<string, string>
      };
    },[])
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialNewMacro);
    
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
      event.preventDefault()
      event.stopPropagation() 

      handleIndividualChange(true, "isLoading")
      const form = event.currentTarget;

      if (form.checkValidity()) {
          const userService = new UserService();

          let newMacro: IMacro = {
            macroLevel: level,
            macroLevelId: "00000000-0000-0000-0000-000000000000",
            macroKey: componentState.macroKey.trim(),
            macroValue: componentState.macroValue
          }

          if(newMacro.macroLevel === 'PRODUCT') newMacro.macroLevelId = "00000000-0000-0000-0000-000000000000"
          if(newMacro.macroLevel === 'PROVIDER') newMacro.macroLevelId = user.userid

          const result = await userService.createMacro(newMacro);
          if (result.succeeded) {
              globalInfo?.setSeverityType(Severity.Success)
              globalInfo?.setNotificationMessage(t('macro.notifications.successaddmacro'))
              handleClose();
              fetchMacros();
          } else {
              if (result.errors) {
                let errorMessage = t('macro.notifications.failaddmacro');
                if(result.errors.find(error => error.code === "DuplicatedMacroError")) {
                  errorMessage = `${errorMessage}. The macro with the given key already exists on the given level`
                }
                globalInfo?.setSeverityType(Severity.Error)
                globalInfo?.setNotificationMessage(errorMessage)
                handleIndividualChange(result.errors, "errors")
              }
          }
      }
      handleIndividualChange(false, "isLoading")
    }

    // handlers
    const handleReset = useCallback(() => {
      handleMultipleChange(initialNewMacro)
    },[handleMultipleChange, initialNewMacro])
  
    const handleOpen = useCallback(() => {
      handleIndividualChange(true, "visible")
    },[handleIndividualChange]);

    const handleClose = useCallback(() => {
      handleIndividualChange(false, "visible");
      handleReset();
    },[handleIndividualChange, handleReset]);

    const handleChangeKey = useCallback((key:string) => {
      handleIndividualChange(key, "macroKey")
    }, [handleIndividualChange])

    const handleChangeValue = useCallback((value:string) => {
      handleIndividualChange(value, "macroValue")
    }, [handleIndividualChange])

    return (
        <>
            <CButton
                className="btn-add"
                size="sm" type="button"
                onClick={handleOpen}
            >+</CButton>
            <MacroModal
              visible={componentState.visible}
              isLoading={componentState.isLoading}
              macroLevel={level}
              macroKey={componentState.macroKey}
              macroValue={componentState.macroValue}
              onClose={handleClose}
              onSubmit={handleSubmit}
              errors={componentState.errors}
              validationErrors={componentState.validationErrors}
              onChangeMacroKey={handleChangeKey}
              onChangeMacroValue={handleChangeValue}
            />
        </>
    )

}

export default memo(CreateMacro)