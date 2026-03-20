import { ReactNode } from 'react';
import { Snackbar, Alert } from "@mui/material";

export enum Severity {
    Success = "success",
    Error = "error",
    Info = "info",
    Warning = "warning"
}

export default function GeneralSnackBar(props: { message: string | ReactNode | undefined, setMessage: any, severityType?: Severity }) {

    const handleClose = (event: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') {
            return;
        }
        props.setMessage(undefined);
    };

    return (
        <> 
            {
                props.message ? 
                <Snackbar
                    open={!!props.message}
                    autoHideDuration={6000}
                    onClose={handleClose}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                >
                    <Alert onClose={handleClose} severity={props.severityType} sx={{ width: '100%' }}>
                        {props.message}
                    </Alert>
                </Snackbar> : 
                null
            }        
        </>
    )
}