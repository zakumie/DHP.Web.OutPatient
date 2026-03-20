import SpeakerIcon from '@mui/icons-material/Speaker';
import { IconButton } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import useDevices from '../../hooks/vonage/useDevices';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import React, { useState, useEffect } from 'react';
import { t } from 'i18next';

interface SpeakerSelectorProps {
  cameraPublishing: boolean;
  changeAudioOutput: (audioOutputId: string) => void;
  getCurrentAudioOutput: () => Promise<string>;
}

const SpeakerSelector: React.FC<SpeakerSelectorProps> = ({
  cameraPublishing,
  changeAudioOutput,
  getCurrentAudioOutput,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [devicesAvailable, setDevicesAvailable] = useState<any[] | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [audioOutputId, setAudioOutputId] = useState<string>('');

  const { deviceInfo } = useDevices();
  const open = Boolean(anchorEl);
  const ITEM_HEIGHT = 48;

  useEffect(() => {
    if (deviceInfo) {
      setDevicesAvailable(deviceInfo.audioOutputDevices);
    }

    if (cameraPublishing && devicesAvailable) {
      getCurrentAudioOutput().then((id) => setAudioOutputId(id));

      const indexOfSelectedElement = devicesAvailable.indexOf(
        devicesAvailable.find((e) => e.deviceId === audioOutputId)
      );

      setSelectedIndex(indexOfSelectedElement);
    }
  }, [cameraPublishing, deviceInfo, audioOutputId, devicesAvailable, getCurrentAudioOutput]);

  useEffect(() => {
    if (devicesAvailable) {
      const audioOutputsAvailable = devicesAvailable.map((e) => e.label);
      setOptions(audioOutputsAvailable);
    }
  }, [devicesAvailable]);

  const handleChangeAudioOutput = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, index: number) => {
    setSelectedIndex(index);
    const audioOutputId = devicesAvailable?.find(
      (device) => device.label === event.currentTarget.textContent
    )?.deviceId;
    if (audioOutputId) {
      changeAudioOutput(audioOutputId);
    }
    handleClose();
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  return (
    <div>
      <Tooltip title={<div>{t('patient.telehealth.changeaudiooutput')}</div>}>
        <IconButton
          aria-label="more"
          aria-controls="long-menu"
          aria-haspopup="true"
          className="toolbar-buttons"
          onClick={handleClick}
        >
          <SpeakerIcon style={{ color: "white" }} />
        </IconButton>
      </Tooltip>
      <Menu
        id="long-menu"
        anchorEl={anchorEl}
        keepMounted
        open={open}
        onClose={handleClose}
        PaperProps={{
          style: {
            maxHeight: ITEM_HEIGHT * 4.5,
            width: '70ch',
          },
        }}
      >
        {options.map((option, index) => (
          <MenuItem
            key={option}
            selected={index === selectedIndex}
            onClick={(event) => handleChangeAudioOutput(event, index)}
            className={index === selectedIndex ? 'selected' : ''}
          >
            {option}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
};

export default SpeakerSelector;
