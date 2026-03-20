import { styled, Tooltip, tooltipClasses, TooltipProps } from '@mui/material';

export const GreenToolTip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} />
  ))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: "#107DAC",
      color: "white",
      padding: '10px',
      fontWeight: 400,
      fontSize: '0.75rem',
      maxWidth: "100%"
    },
  }));