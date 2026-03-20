import { ReactNode, useState } from 'react';
import { Tooltip } from '@mui/material';
import { DeleteVitalSignButton } from './DeleteVitalSignButton';
import { IVitalSignsTableContext, useVitalSignsTable } from './VitalSignsTableContext';

interface VitalSignsTooltipProps<TData> extends Partial<Pick<IVitalSignsTableContext<TData>, 'accessor' | 'getColorString' | 'getFontWeight' | 'getWithTooltip' | 'getIsDeletable' | 'onDelete' | 'formatDate'>> {
  children?: ((head: TData) => ReactNode) | ReactNode;
  getIsHidden?: (head?: TData) => boolean;
  title?: (vital: TData) => ReactNode;
  type?: number;
  date?: string;
  dateVitals?: TData[];
  head?: TData;
}

export const VitalSignsTooltip = <TData extends { id: string }>({
  children,
  getIsHidden,
  title,
  type,
  date,
  dateVitals,
  head,
  ...rest
}: VitalSignsTooltipProps<TData>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const ctx = useVitalSignsTable<TData>();
  const {
    accessor = ctx.accessor,
    getColorString = ctx.getColorString,
    getFontWeight = ctx.getFontWeight,
    getWithTooltip = ctx.getWithTooltip,
    getIsDeletable = ctx.getIsDeletable,
    onDelete = ctx.onDelete,
    formatDate = ctx.formatDate,
  } = rest;

  if (getIsHidden?.(head)) {
    return null;
  }

  const withTooltip = getWithTooltip?.(dateVitals);

  const handleOpen = () => {
    setIsDisabled(true);
    setIsOpen(false);
  };

  const handleClose = () => {
    setIsDisabled(false);
  };

  const content = (
    <div>
      {(() => {
        if (!head) {
          return null;
        }
        if (children) {
          return typeof children === 'function' ? children(head) : children;
        }
        const value = accessor?.(head, date);
        const color = type ? getColorString?.(head, type) : undefined;
        return (
          <div style={color ? { color, fontWeight: getFontWeight?.(color) } : undefined}>
            {value}
          </div>
        );
      })()}
      <div>
        {head && getIsDeletable?.(head) && <DeleteVitalSignButton value={head} onDelete={onDelete} onOpen={handleOpen} onClose={handleClose} />}
      </div>
    </div>
  );

  if (!withTooltip) {
    return content;
  }

  const openTooltip = () => {
    setIsOpen(true);
  };

  const closeTooltip = () => {
    setIsOpen(false);
  };

  return (
    <>
      <Tooltip
        open={isOpen}
        onOpen={openTooltip}
        onClose={closeTooltip}
        disableFocusListener={isDisabled}
        disableHoverListener={isDisabled}
        disableTouchListener={isDisabled}
        componentsProps={{
          tooltip: {
            sx: {
              backgroundColor: '#D0DDEA',
              color: 'black',
              padding: '10px',
            }
          },
          arrow: { sx: { color: '#D0DDEA' } }
        }}
        PopperProps={{ placement: 'auto' }}
        title={
          <div style={{ fontSize: '0.75rem' }}>
            {dateVitals?.map((vital) => (
              <div key={vital.id} style={{ display: 'flex' }}>
                {(() => {
                  if (title) {
                    return title(vital);
                  }
                  const value = accessor?.(vital);
                  const color = type ? getColorString?.(vital, type) : undefined;
                  return <div style={color ? { color } : undefined}>{value}</div>;
                })()}
                <div style={{ marginLeft: '0.5rem' }}>{formatDate(vital)}</div>
              </div>
            ))}
          </div>
        }
        arrow
      >
        {content}
      </Tooltip>
    </>
  );
};
