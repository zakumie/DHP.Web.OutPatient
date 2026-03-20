import React, { useEffect, useState, useRef, useContext } from 'react';
import { IconButton, ButtonGroup, Tooltip, Popper, Grow, Paper, MenuList, MenuItem, ClickAwayListener } from '@mui/material';
import VideoCam from '@mui/icons-material/Videocam';
import VideocamOff from '@mui/icons-material/VideocamOff';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import useDevices from '../../../hooks/vonage/useDevices';
import { t } from 'i18next';
import { TeleHealthUserSettings } from '../models';

interface MuteVideoButtonProps {
  user: TeleHealthUserSettings;
  hasVideo: boolean;
  toggleVideo: () => void;
  getVideoSource: () => { deviceId: string } | undefined;
  cameraPublishing: boolean;
  changeVideoSource: (deviceId: string) => void;
}

const MuteVideoButton: React.FC<MuteVideoButtonProps> = ({
  hasVideo,
  user,
  toggleVideo,
  getVideoSource,
  cameraPublishing,
  changeVideoSource
}) => {
  const title = hasVideo ? t('patient.telehealth.disablecamera') : t('patient.telehealth.enablecamera');
  const { deviceInfo } = useDevices();
  const [devicesAvailable, setDevicesAvailable] = useState<any[] | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (deviceInfo) {
      setDevicesAvailable(deviceInfo.videoInputDevices);
    }

    if (cameraPublishing) {
      const currentDeviceId = getVideoSource()?.deviceId;

      const indexOfSelectedElement = devicesAvailable?.findIndex(
        (e) => e.deviceId === currentDeviceId
      );
      setSelectedIndex(indexOfSelectedElement ?? 0);
    }
  }, [cameraPublishing, getVideoSource, deviceInfo, devicesAvailable]);

  useEffect(() => {
    if (devicesAvailable && !user.videoEffects.backgroundBlur) {
      const videoDevicesAvailable = devicesAvailable.map((e) => e.label);
      setOptions(videoDevicesAvailable);
    }
    if (user.videoEffects.backgroundBlur) setOptions(['Not available with Background Blurring']);
  }, [devicesAvailable, user.videoEffects.backgroundBlur]);

  const handleChangeVideoSource = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, index: number) => {
    setSelectedIndex(index);
    setOpen(false);
    const videoDeviceId = devicesAvailable?.find(
      (device) => device.label === event.currentTarget.textContent
    )?.deviceId;
    if (videoDeviceId) changeVideoSource(videoDeviceId);
  };


  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: MouseEvent | TouchEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
      return;
    }
    setOpen(false);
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
        <Tooltip title={title} aria-label="add">
          <IconButton
            onClick={toggleVideo}
            color="inherit"
            edge="start"
            aria-label="videoCamera"
            sx={{
              borderRadius: '50%',
              borderRight: '1px solid #bdbdbd',
              borderTopRightRadius: '0',
              borderBottomRightRadius: '0',
              margin: '8px',
              marginRight: '0',
              padding: '8px',
              backgroundColor: !hasVideo ? 'red' : 'primary.main',
              color: !hasVideo ? 'darkgray' : 'white',
              '&:hover': {
                backgroundColor: !hasVideo ? 'red' : 'primary.main',
              },
            }}
          >
            {!hasVideo ? <VideocamOff style={{ color: "white" }} /> : <VideoCam style={{ color: "white" }} />}
          </IconButton>
        </Tooltip>
        <IconButton
          aria-controls={open ? 'split-button-menu' : undefined}
          aria-expanded={open ? 'true' : undefined}
          aria-label="select merge strategy"
          aria-haspopup="menu"
          onClick={handleToggle}
          sx={{
            borderRadius: '50%',
            borderLeft: '1px solid #bdbdbd',
            backgroundColor: '#32353a',
            borderTopLeftRadius: '0',
            borderBottomLeftRadius: '0',
            margin: '8px 0 8px 0',
            padding: '8px',
            '&:hover': {
              backgroundColor: '#32353a'
            },
          }}
        >
          <ArrowDropDownIcon style={{ color: "white" }} />
        </IconButton>
      </ButtonGroup>

      <Popper
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}

          >
            <Paper>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList id="split-button-menu">
                  {options.map((option, index) => (
                    <MenuItem
                      key={option}
                      selected={index === selectedIndex}
                      onClick={(event) => handleChangeVideoSource(event, index)}
                      disabled={user.videoEffects.backgroundBlur}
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

export default MuteVideoButton;
