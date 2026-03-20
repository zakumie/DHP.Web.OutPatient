import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckIcon from '@mui/icons-material/Check';
import { Tooltip } from '@mui/material';
import { FC, Fragment } from 'react';

export type ValidationStatus = { status: 'valid' }
| { status: 'invalid', message: string[] }
| { status: 'warning', message: string[] }

const getErrorIcon = () => <WarningAmberIcon fontSize="small" htmlColor='red' />
const getWarningIcon = () => <ErrorOutlineIcon fontSize="small" htmlColor='#ffbf00' />

const getTootltip = (s: string[], children: any) => {
    const content = <div>{s.map((x, i) => (<Fragment key={i}>{x}<br /></Fragment>))}</div>
    return (
      <Tooltip title={content} placement='right'>{children}</Tooltip>
    )
}

export const ValidationIcon: FC<{validationStatus?: ValidationStatus}> = ({validationStatus}) => {
  switch(validationStatus?.status)
  {
    case 'valid': return <CheckIcon fontSize="small" htmlColor='green'/>
    case 'invalid': return getTootltip(validationStatus.message, getErrorIcon());
    case 'warning': return getTootltip(validationStatus.message, getWarningIcon());

    default:
      return null;
  }
}

export type SectionTitleProps = {
    text: string;
    status?: ValidationStatus;
}

const SectionTitle: FC<SectionTitleProps> = ({
    text, 
    status
}) => (
    <div style={{display:'flex', flexDirection:'column'}}>
      <div style={{display:'grid',gridTemplateColumns:'20px 1fr'}}>
        <div style={{justifySelf:'center'}}>
            <ValidationIcon validationStatus={status} />
        </div>
        <div style={{marginLeft:'2px'}}>
          {text}
        </div>
      </div>
    </div>
  );

  export default SectionTitle;