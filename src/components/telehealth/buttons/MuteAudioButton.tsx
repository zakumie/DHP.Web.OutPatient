import React, {  useEffect, useRef } from 'react';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import {
  IconButton,
  Tooltip,
  ButtonGroup,
  ClickAwayListener,
  Grow,
  Paper,
  Popper,
  MenuItem,
  MenuList,
} from '@mui/material';

import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Device } from '@vonage/video-express';
import useDevices from 'hooks/vonage/useDevices';
import { t } from 'i18next';
import { useMultiState } from 'hooks/useMultiState';

interface MuteAudioButtonProps {
  toggleAudio: () => void;
  hasAudio: boolean;
  getAudioSource: () => Promise<string>;
  cameraPublishing: boolean;
  changeAudioSource: (deviceId: string) => void;
}

const MuteAudioButton: React.FC<MuteAudioButtonProps> = ({
  toggleAudio,
  hasAudio,
  getAudioSource,
  cameraPublishing,
  changeAudioSource,
}) => {
  const title = hasAudio ? t('patient.telehealth.disablemicrophone') : t('patient.telehealth.enablemicrophone');
  const { deviceInfo } = useDevices();

  const anchorRef = useRef<HTMLDivElement>(null);

  const initialState = {
    audioDeviceId: '',
    selectedIndex: 0,
    open: false,
    options: [] as string[],
    devicesAvailable: [] as Device[] | null
  }

  const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);

  useEffect(() => {
    const setAudioSource = async () => {
      if (cameraPublishing && deviceInfo?.audioInputDevices) {
        handleIndividualChange(deviceInfo.audioInputDevices, "devicesAvailable")

        const audioSourceId = await getAudioSource();
        const indexOfSelectedElement = deviceInfo.audioInputDevices.findIndex(
          (e) => e.deviceId === audioSourceId
        );
        handleMultipleChange({
          audioDeviceId: audioSourceId,
          selectedIndex: indexOfSelectedElement
        })
      }
    }
    setAudioSource();

  }, [
    cameraPublishing,
    getAudioSource,
    deviceInfo,
    componentState.devicesAvailable
  ]);

  useEffect(() => {
    if (componentState.devicesAvailable) {
      const audioDevicesAvailable = componentState.devicesAvailable.map((e) => e.label);
      handleIndividualChange(audioDevicesAvailable, 'options');
    }
  }, [componentState.devicesAvailable]);

  const handleChangeAudioSource = (
    event: React.MouseEvent<HTMLLIElement, MouseEvent>,
    index: number
  ) => {
    handleMultipleChange({
      selectedIndex: index,
      open: false
    })
    const selectedDevice = componentState.devicesAvailable?.find(
      (device) => device.label === event.currentTarget.textContent
    );
    if (selectedDevice) {
      changeAudioSource(selectedDevice.deviceId);
    }
  };

  const handleToggle = () => {
    handleIndividualChange(!componentState.open, "open");
  };

  const handleClose = (event: MouseEvent | TouchEvent) => {
    if (
      anchorRef.current &&
      anchorRef.current.contains(event.target as Node)
    ) {
      return;
    }
    handleIndividualChange(false, 'open')
  };

  return (
    <>
      <ButtonGroup
        disableElevation
        className='group-button'
        variant="contained"
        ref={anchorRef}
        aria-label="split button"
      >
        <Tooltip title={title} aria-label="mic-toggle">
          <IconButton
            edge="start"
            color="inherit"
            aria-label="mic"
            onClick={toggleAudio}
            sx={{
              borderRadius: '50%',
              borderRight: '1px solid #bdbdbd',
              borderTopRightRadius: '0',
              borderBottomRightRadius: '0',
              margin: '8px',
              marginRight: '0',
              padding: '8px',
              backgroundColor: !hasAudio ? 'red' : 'primary.main',
              color: !hasAudio ? 'darkgray' : 'white',
              '&:hover': {
                backgroundColor: !hasAudio ? 'red' : 'primary.main',
              },
            }}
          >
            {!hasAudio ? (
              <MicOffIcon fontSize="inherit" style={{ color: "white" }} />
            ) : (
              <MicIcon fontSize="inherit" style={{ color: "white" }} />
            )}
          </IconButton>
        </Tooltip>
        <IconButton
          aria-controls={componentState.open ? 'split-button-menu' : undefined}
          aria-expanded={componentState.open ? 'true' : undefined}
          aria-label="select audio source"
          aria-haspopup="menu"
          onClick={handleToggle}
          sx={{
            borderRadius: '50%',
            borderLeft: '1px solid #bdbdbd',
            backgroundColor: '#32353a',
            borderTopLeftRadius: '0',
            borderBottomLeftRadius: '0',
            margin: '8px 0 8px 0',
            '&:hover': {
              backgroundColor: '#32353a'
            },
          }}
        >
          <ArrowDropDownIcon style={{ color: "white" }} />
        </IconButton>
      </ButtonGroup>

      <Popper
        open={componentState.open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin:
                placement === 'bottom' ? 'center top' : 'center bottom',
            }}
          >
            <Paper>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList id="split-button-menu">
                  {componentState.options.map((option, index) => (
                    <MenuItem
                      key={option}
                      selected={index === componentState.selectedIndex}
                      onClick={(event) =>
                        handleChangeAudioSource(
                          event as React.MouseEvent<HTMLLIElement, MouseEvent>,
                          index
                        )
                      }
                    >
                      {option}
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </>
  );
};

export default MuteAudioButton;
