import { IMacro, TMacroLevel } from '../../../services/UserService';
export interface IMacroGridColumn {
  key: string;
  label: string;
  _style: { width: string };
  filter: boolean;
  sorter?: boolean;
}

export interface IMacroGridScopedColumns {
  [key: string]: (item: IMacro) => JSX.Element;
}

export interface IMacrosGridProps {
  macros: IMacro[],
  isLoading: boolean,
  fetchMacros?: () => Promise<void>,
  level?: TMacroLevel,
  noActions?: boolean
}
