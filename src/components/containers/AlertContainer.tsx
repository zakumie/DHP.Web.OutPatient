import { IdentityError } from "helpers/ErrorsHelper";
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

interface AlertContainerProps {
    alertType: "warning" | "error" | undefined;
    errors: IdentityError[];
    title?: string;
    children?: React.ReactNode;
}

const getBackgroundColorFromType = (type: AlertContainerProps["alertType"]) => {
    switch (type) {
        case 'error': return '#FFF4F4';
        case 'warning': return '#FFF6ED';
        case undefined: return '';
    }    
}

const getColorFromType = (type: AlertContainerProps["alertType"]) => {
    switch (type) {
        case 'error': return '#FF0000';
        case 'warning': return '#FF932D';
        case undefined: return 'black';
    }
}

const getIconFromType = (type: AlertContainerProps["alertType"], key: number) => {
    switch (type) {
        case "error": return <WarningAmberIcon key={key} style={{ color: "#FF0000" }}/>
        case "warning": return <ErrorOutlineIcon key={key} style={{ color: "#FF932D" }} />
        case undefined: return <></>
    }
}

export const AlertContainer = ({alertType, errors, title, children}: AlertContainerProps) => {

    return errors.length === 0 ? null : (
        <div style={{ marginTop: "12px", marginBottom: "12px" }}>
            <div>
                {title && <span style={{ color: getColorFromType(alertType) }}>{title}</span>}
            </div>
            <div 
                style={{ 
                    border: `1px solid ${getColorFromType(alertType)}`, 
                    backgroundColor: getBackgroundColorFromType(alertType),
                    padding: "12px",
                    borderRadius: "4px"
                }}
            >
                {
                    errors.map((identityError: IdentityError, index: number) => (
                        <div>
                            {
                                getIconFromType(alertType, index)
                            }
                            <span style={{ color: "black", marginLeft: "4px" }}>{identityError.description}</span>
                        </div>
                    ))
                }
                {children && <div>{children}</div>}
            </div>
        </div>
    );

}