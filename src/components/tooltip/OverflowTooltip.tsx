import { styled, Tooltip, tooltipClasses, TooltipProps } from "@mui/material";

const OverflowToolTip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} />
))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: "#2B2D42",
        color: "white",
        padding: "10px",
        fontWeight: 400,
        fontSize: "0.75rem",
        maxWidth: "500px",
    },
}));

export default OverflowToolTip;
