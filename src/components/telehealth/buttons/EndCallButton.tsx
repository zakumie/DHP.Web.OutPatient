import React from 'react';
import CallEndIcon from '@mui/icons-material/CallEnd';
import { IconButton } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';

interface EndCallIconProps {
  handleEndCall: () => void;
}

const EndCallIcon: React.FC<EndCallIconProps> = ({ handleEndCall }) => {
  return (
    <Tooltip title="End call" aria-label="end-call">
      <IconButton
        edge="start"
        color="inherit"
        aria-label="videoCamera"
        className='end-call-icon'
        onClick={handleEndCall}
        sx={{
          padding: '8px',
          margin: '4px 8px',
          color: '#fff',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          backgroundColor: 'red',
          '&:hover': {
            backgroundColor: 'red'
          },
        }}
      >
        <CallEndIcon fontSize="inherit" />
      </IconButton>
    </Tooltip>
  );
};

export default EndCallIcon;
