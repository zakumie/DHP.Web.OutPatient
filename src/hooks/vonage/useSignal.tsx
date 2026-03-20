import moment from 'moment';
import React, { useEffect } from 'react';

// Define EMOJIS with strict typing
export const EMOJIS: Record<'thumbsup' | 'thumbsdown' | 'love', string> = {
  thumbsup: '👍',
  thumbsdown: '👎',
  love: '❤️',
};

export type Message = {
  data: string;
  isSentByMe: boolean;
  from: any;
  date: string
}

export default function useSignal({ room }: any) {
  const teleHealthMessageKey = `teleHealthMessageKey-${room?.roomId}`
  const teleHealthMessages = sessionStorage.getItem(teleHealthMessageKey)
  const [listOfMessages, setListOfMessages] = React.useState<Message[]>(teleHealthMessages ? JSON.parse(teleHealthMessages):[]);
  

  const sendSignal = React.useCallback(
    (data, type) => {
      if (room) {
        room.signal({ type: type, data: data });
      }
    },
    [room]
  );

  const signalListener = React.useCallback(({ data, isSentByMe, from }) => {
    const date = moment(new Date().getTime()).format('HH:mm');
    addMessageToList(data, isSentByMe, from, date);
  }, []);

  const addMessageToList = React.useCallback((data, isSentByMe, from, date) => {
    setListOfMessages((prev) => [...prev, { data, isSentByMe, from, date }]);
  }, []);

  useEffect(() => {
    if (room) {
      room.on('signal:text', signalListener);
    }
    return function cleanup() {
      if (room) {
        room.off('signal:text', signalListener);
      }
    };
  }, [room, signalListener]);

  useEffect(()=>{
    if (listOfMessages.length > 0){
      sessionStorage.setItem(teleHealthMessageKey, JSON.stringify(listOfMessages));
    }
  }, [listOfMessages])

  return {
    sendSignal,
    listOfMessages,
  };
}
