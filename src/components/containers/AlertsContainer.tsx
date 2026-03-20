import { CAlert } from '@coreui/react-pro';
import { IdentityError } from '../../helpers/ErrorsHelper';

interface AlertsContainerProps {
    errors?: IdentityError[],
    type: 'Success' | 'Error' | 'Warning' | 'Info' | undefined | string
    defaultMessage?: string,
    className?: string
}

const GetColorFromType = (type: string | undefined): string=> {
    switch(type){
        case 'Error': return 'danger';
        case 'Warning': return 'warning';
        case undefined: return 'primary';
        default: return type.toLowerCase();
    }    
}

const AlertsContainer: React.FC<AlertsContainerProps> = ({type, errors, defaultMessage, className}) => {
    return (
        <CAlert className={(type === undefined) ? "hidden" : className??"text-align-left"} color={GetColorFromType(type)}>
            { (type && (errors === undefined || errors?.length === 0))
                ? defaultMessage
                : errors?.map((value: IdentityError, index: number) => {
                    if(value.code === 'total-time-spent') {
                        return <div key={index} style={{fontWeight: "bold", fontSize: "14px"}}>{value.description}</div>
                    }
                    if(type === 'Warning') {
                        return <div key={index} style={{color: 'black'}}>{value.description}</div>
                    }
                    return <div key={index}>{value.description}</div>
                })}
        </CAlert>
    );
}

export default AlertsContainer;