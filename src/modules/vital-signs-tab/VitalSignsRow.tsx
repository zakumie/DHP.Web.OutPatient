import { Grid } from '@mui/material';
import {
  Fragment,
  ReactElement,
  ReactNode,
  cloneElement,
} from 'react';
import { IVitalSignsTableContext, useVitalSignsTable } from './VitalSignsTableContext';
import { VitalSignsCol } from './VitalSignsCol';
import { VitalSignsTooltip } from './VitalSignsTooltip';

const defaultChildren = (<VitalSignsCol><VitalSignsTooltip /></VitalSignsCol>);

type ValidElement = ReactElement<{ type: number; date: string }>;

interface VitalSignsRowProps<TData> extends Partial<Pick<IVitalSignsTableContext<TData>, 'dates' | 'createHandleRowClick'>> {
  children?: ((type: number, date: string) => ValidElement) | ValidElement;
  type: number;
  name: ReactNode;
  unit?: ReactNode;
}

export const VitalSignsRow = <TData,>({
  children = defaultChildren,
  type,
  name,
  unit,
  ...rest
}: VitalSignsRowProps<TData>) => {
  const ctx = useVitalSignsTable<TData>();
  const {
    dates = ctx.dates,
    createHandleRowClick = ctx.createHandleRowClick,
  } = rest;
  return (
    <Grid container>
      <Grid
        item
        xs={3}
        p={1}
        borderBottom={2}
        borderColor="#D0DDEA"
        onClick={createHandleRowClick?.(type)}
      >
        <Grid container columnSpacing={0.25}>
          <Grid item xs>
            {name}
          </Grid>
          <Grid item whiteSpace="nowrap">
            {unit}
          </Grid>
        </Grid>
      </Grid>
      {dates.length > 0 &&
        dates.map((date) => (
          <Fragment key={date}>
            {cloneElement(
              typeof children === 'function' ? children(type, date) : children,
              { type, date },
            )}
          </Fragment>
        ))}
    </Grid>
  );
};
