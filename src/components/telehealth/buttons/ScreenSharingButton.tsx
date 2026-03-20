import React from 'react';
import ScreenShare from '@mui/icons-material/ScreenShare';
import StopScreenShare from '@mui/icons-material/StopScreenShare';
import { IconButton } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import { t } from 'i18next';

interface ScreenSharingButtonProps {
  isScreenSharing: boolean;
  startScreenSharing: () => void;
  stopScreenSharing: () => void;
}

const ScreenSharingButton: React.FC<ScreenSharingButtonProps> = ({
  isScreenSharing,
  startScreenSharing,
  stopScreenSharing,
}) => {
  const handleScreenSharing = () => {
    isScreenSharing ? stopScreenSharing() : startScreenSharing();
  };

  const title = isScreenSharing ? t('patient.telehealth.stopscreensharing') : t('patient.telehealth.startscreensharing');

  return (
    <Tooltip title={title} aria-label="add">
      <IconButton
        edge="start"
        color="inherit"
        aria-label="mic"
        onClick={handleScreenSharing}
        className={`toolbar-buttons ${isScreenSharing ? 'activeButton' : ''
          }`}
      >
        {isScreenSharing ? (
          <StopScreenShare fontSize="inherit" style={{ color: "white" }} />
        ) : (
            <ScreenShare fontSize="inherit" style={{ color: "white" }} />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default ScreenSharingButton;
