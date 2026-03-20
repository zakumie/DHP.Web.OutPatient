import { memo, ChangeEvent, useState } from 'react';
import { t } from 'i18next';
import { CTooltip, CFormInput, CImage } from "@coreui/react-pro";
import { cilTrash } from "@coreui/icons-pro";
import CIcon from "@coreui/icons-react";
import { TextareaAutosize } from "@mui/material";

// services and types
import UserService, { IMacro } from '../../services/UserService';
import { IMacroGridColumn, IMacroGridScopedColumns, IMacrosGridProps } from './types/MacrosGrid.type';

// components
import Grid from "../../components/grid/Grid"
import { Severity } from '../../components/notifications/GeneralSnackBar';
import MacroModalDelete from './modals/MacroModalDelete';

// helpers and hooks
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { HasUserPermission } from "../../helpers/GlobalHelper";

// constants
import configData from '../../config.json'
import { MACRO_KEY_MAX_LENGTH, MACRO_VALUE_MAX_LENGTH } from "../../constants/globalConstants";

// assets
import ShareMacroIcon from "../../assets/images/macros/shareMacroIcon.svg"
import ShareMacroDisabledIcon from "../../assets/images/macros/shareMacroDisabledIcon.svg"

const MacrosGrid = ({
  macros,
  isLoading,
  fetchMacros,
  level,
  noActions
}:IMacrosGridProps) => {
  const userService = new UserService();
  const globalInfo = useGlobalContext();

  const canEditMacroByPermission = HasUserPermission(configData.PERMISSIONS.EDIT_MACRO,globalInfo?.Permissions)
  const canDeleteMacro = HasUserPermission(configData.PERMISSIONS.DELETE_MACRO,globalInfo?.Permissions);

  const [editKeyString, setEditKeyString] = useState<string>('');
  const [editValueString, setEditValueString] = useState<string>('');
  const [editMacroId, setEditMacroId] = useState<string>('');
  const [macroIntendedToDelete, setMacroIntendedToDelete] = useState<IMacro | null>(null);

  const onDeleteMacro = async ():Promise<void> => {
    try {
      const res:boolean = await userService.deleteMacro(macroIntendedToDelete?.id!);
      if (res) {
        globalInfo?.setSeverityType(Severity.Success)
        globalInfo?.setNotificationMessage(t('macro.notifications.successdeletemacro'))
      } else {
        globalInfo?.setSeverityType(Severity.Error)
        globalInfo?.setNotificationMessage(t('macro.notifications.faildeletemacro'))
      }
    } catch (error) {
      console.error(error);
    } finally {
      setMacroIntendedToDelete(null)
      if(fetchMacros) fetchMacros();
    }
  }

  const onUpdateMacro = async (macro: IMacro):Promise<void> => {
    const userService = new UserService();
    try {
      const res = await userService.updateMacro(macro.id!, macro);
      if (res.succeeded) {
        globalInfo?.setSeverityType(Severity.Success)
        globalInfo?.setNotificationMessage(t('macro.notifications.successupdatemacro'))
      } else {
        let errorMessage = t('macro.notifications.failupdatemacro');
        if(res.errors && res.errors.find(error => error.code === "DuplicateValue")) {
          errorMessage = `${errorMessage}. The macro with the given key already exists on the given level`
        }
        globalInfo?.setSeverityType(Severity.Error)
        globalInfo?.setNotificationMessage(errorMessage)
      }
    } catch (error) {
      console.error(error);
    } finally {
      if(fetchMacros) fetchMacros();
    }
  }

  const onChangeMacroKey = (macroId:string, macroKey:string) => {
    // don't update if there is no macroKey string
    if(!macroKey.length) return;
    let editedMacro = macros.find(macro => macro.id === macroId);
    // don't update if the string has not been changed
    if(!editedMacro || editedMacro?.macroKey === macroKey) return;
    // update macroKey
    editedMacro.macroKey = macroKey;
    onUpdateMacro(editedMacro);
  }

  const onChangeMacroValue = (macroId:string, macroValue:string) => {
    // don't update if there is no macroKey string
    if(!macroValue.length) return
    let editedMacro = macros.find(macro => macro.id === macroId);
    // don't update if the string has not been changed
    if(!editedMacro || editedMacro?.macroValue === macroValue) return
    // update macroKey
    editedMacro.macroValue = macroValue;
    onUpdateMacro(editedMacro);
  }

  const macroKeyTextInput = (macro: IMacro) => {
    const canEditMacroByLevel = (macro.macroLevel === level);

    if(canEditMacroByPermission && canEditMacroByLevel) {
      const editedKeyString = macro.id === editMacroId ? editKeyString : ''
      return (
        <CFormInput
          id={`inputMacroKey_${macro.id}`}
          type="text"
          required
          className='app-form-input'
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEditKeyString(e.target.value.replace(/[^\w\s]|_/gi, ""))}
          value={editedKeyString || macro.macroKey}
          onFocus={(el) => {
            if(el.target) {
              setEditKeyString(el.target.value);
              setEditMacroId(macro.id!);
            } 
          }}
          onBlur={() => {
            onChangeMacroKey(macro.id!, editedKeyString.trim());
            setEditKeyString('');
            setEditMacroId('');
          }}
          maxLength={MACRO_KEY_MAX_LENGTH}
        />
      )
    } else {
      return <p style={{ margin: '7px 0'}}>{macro.macroKey}</p>
    }
  }

  const macroValueTextArea = (macro: IMacro) => {
    const canEditMacroByLevel = (macro.macroLevel === level);

    if(canEditMacroByPermission && canEditMacroByLevel) {
      const editedValueString = macro.id === editMacroId ? editValueString : ''
      return (
        <TextareaAutosize
            id={`inputMacroValue_${macro.id}`}
            className='app-form-input'
            value={editedValueString || macro.macroValue}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setEditValueString(e.target.value)}
            maxLength={MACRO_VALUE_MAX_LENGTH}
            minRows={2}
            style={{width: '100%'}}
            onFocus={(el) => {
              if(el.target) {
                setEditValueString(el.target.value);
                setEditMacroId(macro.id!);
              } 
            }}
            onBlur={() => {
              onChangeMacroValue(macro.id!, editedValueString)
              setEditValueString('');
              setEditMacroId('');
            }}
        />
      )
    } else {
      return <p style={{ margin: '7px 0'}} dangerouslySetInnerHTML={{ __html: macro.macroValue.replace(/\n/g,"<br />") }} />
    }
  }

  const macroActions = (macro: IMacro) => {
    const canDeleteMacroByLevel = (macro.macroLevel === level);
    const canShareMacroByLevel = (macro.macroLevel === 'PROVIDER');

    const renderDeleteButton = canDeleteMacro && canDeleteMacroByLevel &&
      (
        <CTooltip
          content={t('macro.buttons.tooltips.delete')}
          placement="top"
        >
          <CIcon
            icon={cilTrash}
            size="sm"
            style={{ marginLeft: 5, color: "red", cursor: "pointer" }}
            onClick={() => setMacroIntendedToDelete(macro)}
          />
        </CTooltip>
      )

    const renderShareButton = canShareMacroByLevel &&
      (
        <CTooltip
          content={macro.shared ? t('macro.buttons.tooltips.unshare') : t('macro.buttons.tooltips.share')}
          placement="top"
        >
          <CImage 
            className="pointer"
            src={macro.shared ? ShareMacroDisabledIcon : ShareMacroIcon}
            style={{ marginLeft: 5 }}
            width={14}
            height={14}
            onClick={() => onUpdateMacro({...macro, shared: !macro.shared})}
          />
        </CTooltip>
      )

    return (
      <td className="py-2">
        <div>
          {renderDeleteButton}
          {renderShareButton}
        </div>
      </td>
    )
  }
  
  // columns
  let columns: IMacroGridColumn[] = [
    { key: 'macroKey', label: t('macro.labels.macrokey'), _style: { width: '20%' }, filter: true },
    { key: 'macroValue', label: t('macro.labels.macrovalue'), _style: { width: '70%' }, filter: false }
  ];
  let scopedColumns: IMacroGridScopedColumns = {
    macroKey: (item: IMacro) => <td>{macroKeyTextInput(item)}</td>,
    macroValue: (item: IMacro) => <td>{macroValueTextArea(item)}</td>
  };
  if (!noActions) {
    columns.push({
      key: 'actions',
      label: t('macro.labels.macroactions'),
      _style: { width: '10%' },
      filter: false,
      sorter: false
    });
    scopedColumns.actions = (item: IMacro) => macroActions(item);
  }
  
  return (
    <>
      <Grid
        sortingColumn="macroKey"
        sortingDirection='asc'
        loading={isLoading}
        columns={columns}
        scopedColumns={scopedColumns}
        items={macros}
        itemsPerPage={configData.GRID_DEFAULT_MACROS_ITEMS_PER_PAGE}
        headerClassName={" macro-header"}
        tableClassName={" macro-table"}
        bodyClassName={" macro-body"}
      />
      <MacroModalDelete
        onCancel={() => setMacroIntendedToDelete(null)}
        onDelete={onDeleteMacro}
        macroKey={macroIntendedToDelete?.macroKey}
        visible={Boolean(macroIntendedToDelete)}
      />
    </>
    
  )
}

export default memo(MacrosGrid)
