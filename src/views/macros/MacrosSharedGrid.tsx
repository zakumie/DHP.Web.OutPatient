import { memo, ReactElement } from 'react';
import { useSelector } from 'react-redux'
import { t } from 'i18next';
import { CTooltip } from "@coreui/react-pro";
import AddIcon from '@mui/icons-material/Add';

// services
import UserService, { IMacro, IMacroShared } from '../../services/UserService';

// componsnts
import Grid from "../../components/grid/Grid"
import { Severity } from '../../components/notifications/GeneralSnackBar';

// helpers and hooks
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { HasUserPermission } from "../../helpers/GlobalHelper";

// constants
import configData from '../../config.json'

// types
import { RootState } from '../../reducers';
import { IMacroGridColumn, IMacroGridScopedColumns, IMacrosGridProps } from './types/MacrosGrid.type';

const MacrosSharedGrid = ({
  macros,
  isLoading,
  fetchMacros
}:IMacrosGridProps) => {
  const userService = new UserService();
  const globalInfo = useGlobalContext();
  const user = useSelector((state: RootState) => state.auth.user);

  const canCreateMacro = HasUserPermission(configData.PERMISSIONS.CREATE_MACRO,globalInfo?.Permissions)

  const onAddToMyMacro = async (macro: IMacroShared):Promise<void> => {
    try {
      let newMacro: IMacro = {
        macroLevel: 'PROVIDER',
        macroLevelId: user.userid,
        macroKey: macro.macroKey,
        macroValue: macro.macroValue
      }
      const res = await userService.createMacro(newMacro);
      if (res.succeeded) {
        globalInfo?.setSeverityType(Severity.Success);
        globalInfo?.setNotificationMessage(t('macro.notifications.successaddmacro'));
      } else {
        let errorMessage = t('macro.notifications.failaddmacro');
        if(res.errors && res.errors.find(error => error.code === "DuplicatedMacroError")) {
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

  const macroActions = (macro: IMacroShared) => {
    let addToMyButtonContent:ReactElement = <></>;

    if(canCreateMacro) {
      addToMyButtonContent = (
        <CTooltip
          content={t('macro.buttons.tooltips.addshared')}
          placement="top"
        >
          <AddIcon
            sx={{ width: 25, height: 25, color: "#1390b9" }}
            style={{ cursor: 'pointer' }}
            onClick={() => onAddToMyMacro(macro)}
          />
        </CTooltip>
      )
    }

    return (
      <td className="py-2">
        <div>{addToMyButtonContent}</div>
      </td>
    )
  }

  // columns
  const columns:IMacroGridColumn[] = [
    { key: 'macroKey', label:  t('macro.labels.macrokey'), _style: { width: '15%' }, filter: true },
    { key: 'authorName', label:  t('macro.labels.macroauthor'), _style: { width: '15%' }, filter: true },
    { key: 'macroValue', label: t('macro.labels.macrovalue'), _style: { width: '65%' }, filter: false },
    { key: 'actions', label: t('macro.labels.macroactions'), _style: { width: '5%' }, filter: false, sorter: false }
  ]
  const scopedColumns:IMacroGridScopedColumns = {
    macroKey: (item: IMacroShared) => { return <td><p style={{ margin: '7px 0'}}>{item.macroKey}</p></td> },
    authorName: (item: IMacroShared) => { return <td><p style={{ margin: '7px 0'}}>{item.authorName}</p></td> },
    macroValue: (item: IMacroShared) => { return <td><p style={{ margin: '7px 0'}} dangerouslySetInnerHTML={{ __html: item.macroValue.replace(/\n/g,"<br />") }} /></td> },
    actions: (item: IMacroShared) => { return macroActions(item) }
  };

  return (
    <Grid
      sortingColumn="macroKey"
      sortingDirection='asc'
      loading={isLoading}
      columns={columns}
      scopedColumns={scopedColumns}
      items={macros}
      itemsPerPage={configData.GRID_SHARED_MACROS_ITEMS_PER_PAGE}
      headerClassName={" macro-header"}
      tableClassName={" macro-table"}
      bodyClassName={" macro-body"}
    />
  )
}

export default memo(MacrosSharedGrid)
