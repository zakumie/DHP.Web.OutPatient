import React, { useState, MouseEvent, KeyboardEvent } from 'react';
import { IconButton, Tooltip, Drawer } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import SideMenu from '../SideMenu';
import useSignal from '../../../hooks/vonage/useSignal';
import Participant from '@vonage/video-express/dist/internal/participant';
import RoomWrapper from '@vonage/video-express/dist/mp/room';

interface MoreOptionsButtonProps {
  participants: Participant[];
  room: RoomWrapper;
  localParticipant: Participant;
}

const MoreOptionsButton: React.FC<MoreOptionsButtonProps> = ({
  participants,
  room,
  localParticipant,
}) => {
  const { listOfMessages } = useSignal({ room });
  const titleToolTip = 'Chat';
  const [state, setState] = useState(false);

  const toggleDrawer =
    (open: boolean) =>
      (event: MouseEvent | KeyboardEvent) => {
        if (
          event.type === 'keydown' &&
          ((event as KeyboardEvent).key === 'Tab' || (event as KeyboardEvent).key === 'Shift')
        ) {
          return;
        }
        setState(open);
      };

  return (
    <div>
      <Tooltip title={titleToolTip} aria-label="add">
        <IconButton
          onClick={toggleDrawer(true)}
          edge="start"
          color="inherit"
          aria-label="mic"
          className="toolbar-buttons"
        >
          <ChatIcon fontSize="inherit" style={{ color: 'white' }} />
        </IconButton>
      </Tooltip>
      <Drawer
        anchor="right"
        open={state}
        onClose={toggleDrawer(false)}
        classes={{ paper: 'paper' }}
      >
        <SideMenu
          room={room}
          participants={participants}
          localParticipant={localParticipant}
          listOfMessages={listOfMessages}
        />
      </Drawer>
    </div>
  );
};

export default MoreOptionsButton;
