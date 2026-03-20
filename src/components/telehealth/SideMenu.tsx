import React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import List from '@mui/material/List';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import Divider from '@mui/material/Divider';
import AppBar from '@mui/material/AppBar';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import { Container } from '@mui/material';
import Participant from '@vonage/video-express/dist/internal/participant';
import RoomWrapper from '@vonage/video-express/dist/mp/room';
import Chat from './Chat';

interface SideMenuProps {
  participants: Participant[];
  room: RoomWrapper;
  localParticipant: Participant;
  listOfMessages: any[];
}

interface TabPanelProps {
  children?: React.ReactNode;
  value: number;
  index: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Container>
          <Box>{children}</Box>
        </Container>
      )}
    </div>
  );
}

const SideMenu: React.FC<SideMenuProps> = ({ participants, room, localParticipant, listOfMessages }) => {
  const [value, setValue] = React.useState < number > (0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }

  return (
    <div className='telehealth-sidebar'>
      <AppBar position="static">
        <Tabs
          style={{background: "black"}}
          value={value}
          onChange={handleChange}
          aria-label="simple tabs example"
        >
          <Tab style={{color: 'white'}} label="Chat" {...a11yProps(0)} />
          <Tab style={{ color: 'white' }} label="List of Participants" {...a11yProps(1)} />
        </Tabs>
      </AppBar>
      <TabPanel value={value} index={0}>
        <Chat room={room} listOfMessages={listOfMessages} />
      </TabPanel>

      <TabPanel value={value} index={1}>
        <List>
          {participants && (
            <>
              <ListItem key={"participants_counter"}>
                <ListItemIcon>
                  <GroupIcon color="primary" />
                </ListItemIcon>
                Participants ({participants.length + 1})
              </ListItem>
            </>
          )}
          {localParticipant && (
            <>
              <ListItem key={localParticipant.id}>
                <ListItemIcon>
                  <PersonIcon color="primary" />
                </ListItemIcon>
                <ListItemText primary={localParticipant.name} />
              </ListItem>
              <Divider />
            </>
          )}
          {participants &&
            participants.length > 0 &&
            participants.map((participant) => (
              <React.Fragment key={participant.id}>
                <ListItem>
                  <ListItemIcon>
                    <PersonIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={participant.name} />
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
        </List>
      </TabPanel>
    </div>
  );
};

export default SideMenu;
