import  { useState , useEffect } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../../reducers';
import { KeyValuePair } from '../../services/AdministrationService';
import configData from '../../config.json'
import moment from 'moment';

interface CurrentDateTimeInterface {
    component?: string;
  }

export const CurrentDateTime = ({ component = 'i' }: CurrentDateTimeInterface) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
    const [date,setDate] = useState(new Date());
    
    useEffect(() => {
        var timer = setInterval(()=>setDate(new Date()), 1000 )
        return function cleanup() {
            clearInterval(timer)
        }    
    });

    const Component = component as keyof JSX.IntrinsicElements;

    return(
        <Component style={{ fontSize: '12px' }}>
            {moment.utc(date).local().format(dateFormat + " " + timeFormat)}
        </Component >
    )
}

export default CurrentDateTime