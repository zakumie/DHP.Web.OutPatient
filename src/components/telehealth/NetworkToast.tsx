import { useEffect, useState } from 'react';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import SignalWifiOffIcon from '@mui/icons-material/SignalWifiOff';
import RouterIcon from '@mui/icons-material/Router';
import Snackbar from '@mui/material/Snackbar';

interface NetworkToastProps {
  networkStatus: string | null
}

export default function NetworkToast({ networkStatus }: NetworkToastProps) {
  const [open, setOpen] = useState(Boolean(networkStatus));

  const getIcon = () => {
    if (networkStatus === 'reconnected') {
      return (
        <CheckCircleOutlineIcon />
      );
    }
    if (networkStatus === 'reconnecting') {
      return (
        <RouterIcon />
      );
    }
    return (
      <SignalWifiOffIcon />
    );
  };

  const handleClose = (reason : any) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  useEffect(() => {
    setOpen(Boolean(networkStatus));
  }, [networkStatus]);

  return (
    <div>
      <Snackbar
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
        open={open}
        onClose={handleClose}
        message={
          <div >
            {getIcon()}
            {networkStatus === 'reconnecting'
              ? 'You are disconnected. Please check your internet connection'
              : `You have been ${networkStatus}`}
          </div>
        }
        action={
          <IconButton
            aria-label="close"
            color="inherit"
            size="small"
            onClick={handleClose}
          >
            <CloseIcon fontSize="inherit" style={{ color: "white" }} />
          </IconButton>
          // </div>
        }
      />
    </div>
  );
}
