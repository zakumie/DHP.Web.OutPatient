import { CSSProperties, MouseEventHandler, ReactNode, createContext, useContext } from 'react';

export interface IVitalSignsTableContext<TData> {
  dates: string[];
  createHandleRowClick?: (typeRefId: number,) => MouseEventHandler<HTMLDivElement> | undefined;
  getTypeDateVitals: (typeRefId: number, date?: string) => TData[] | undefined;
  getIsSelected?: (vital?: TData) => boolean | undefined;
  createHandleCellClick?: (vital?: TData) => MouseEventHandler<HTMLDivElement> | undefined;
  accessor: (vital: TData, date?: string) => ReactNode;
  getColorString?: (vital: TData, typeRefId: number) => string;
  getFontWeight?: (color?: string) => CSSProperties['fontWeight'];
  getWithTooltip?: (vitals?: TData[]) => boolean;
  getIsDeletable?: (vital: TData) => boolean;
  onDelete?: (vital: TData) => void;
  formatDate: (vital: TData) => string;
}

const VitalSignsTableContext = createContext<IVitalSignsTableContext<unknown> | null>(null);

interface VitalSignsTableContextProviderProps<TData> {
  value: IVitalSignsTableContext<TData>;
  children: ReactNode;
}
export const VitalSignsTableContextProvider = <TData,>({ value, children }: VitalSignsTableContextProviderProps<TData>) => (
  <VitalSignsTableContext.Provider value={value as IVitalSignsTableContext<unknown>}>{children}</VitalSignsTableContext.Provider>
);

export const useVitalSignsTable = <TData,>() => {
  const ctx = useContext(VitalSignsTableContext);

  if (!ctx) {
    throw new Error('"useVitalSignsTable" must be used inside "VitalSignsTable"');
  }

  return ctx as IVitalSignsTableContext<TData>;
};
