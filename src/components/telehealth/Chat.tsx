import RoomWrapper from '@vonage/video-express/dist/mp/room';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import useSignal, { Message } from 'hooks/vonage/useSignal';

interface ChatProps {
  room: RoomWrapper,
  listOfMessages: Message[]
}

const Chat = ({ room, listOfMessages }: ChatProps) => {
  const { sendSignal } = useSignal({ room });

  const sendMessage = (text: string) => {
    if (room) sendSignal(text, 'text');
  };

  return (
    <div className='chat-container'>
      <ChatMessages
        chatMessages={listOfMessages}
      ></ChatMessages>
      <div className='chat-input'>
        <ChatInput sendMessage={sendMessage}></ChatInput>
      </div>
    </div>
  );
};

export default Chat;
