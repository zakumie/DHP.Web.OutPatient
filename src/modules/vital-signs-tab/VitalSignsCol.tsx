import { Grid } from '@mui/material';
import { ReactElement, cloneElement } from 'react';
import { IVitalSignsTableContext, useVitalSignsTable } from './VitalSignsTableContext';

type ValidElement<TData> = ReactElement<{
  type?: number;
  date?: string;
  dateVitals?: TData[];
  head?: TData;
}>;

interface VitalSignsColProps<TData> extends Partial<Pick<IVitalSignsTableContext<TData>, 'getTypeDateVitals' | 'getIsSelected' | 'createHandleCellClick'>> {
  children:
    | ((dateVitals: TData[], head: TData) => ValidElement<TData>)
    | ValidElement<TData>;
  type?: number;
  date?: string;
}

export const VitalSignsCol = <TData,>({
  children,
  type,
  date,
  ...rest
}: VitalSignsColProps<TData>) => {
  const ctx = useVitalSignsTable<TData>();
  const {
    getTypeDateVitals = ctx.getTypeDateVitals,
    getIsSelected = ctx.getIsSelected,
    createHandleCellClick = ctx.createHandleCellClick,
  } = rest;

  if (!type || !date) {
    return null;
  }

  const dateVitals = getTypeDateVitals(type, date);
  const head = dateVitals?.[0];

  return (
    <Grid
      item
      xs
      px={0.25}
      py={0.5}
      borderLeft={2}
      borderBottom={2}
      borderColor="#D0DDEA"
      textAlign="center"
      bgcolor={getIsSelected?.(head) ? '#DBF6FD' : 'inherit'}
      onClick={createHandleCellClick?.(head)}
      display="flex"
      flexDirection="column"
      justifyContent="center"
      fontStyle="italic"
    >
      {dateVitals && head ? (
        cloneElement(
          typeof children === 'function'
            ? children(dateVitals, head)
            : children,
          { type, date, dateVitals, head },
        )
      ) : (
        null
      )}
    </Grid>
  );
};
