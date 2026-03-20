import { createContext, MutableRefObject, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SignalRConnectionContext } from "./SignalRConnectionContext";
import { ChatMessage as AariChatMessage, StreamTokenType } from "services/ChatbotService";
import { generateUUID } from "helpers/GlobalHelper";
import { FeedbackCommentStatus, FeedbackVoteStatus } from "constants/aiCostants";
import { useDispatch } from "react-redux";
import { aariStreamer } from "modules/ai/aari/aariStreamer";
import { updateAariStreamBuffer, completeAariStream, startAariStream } from "slices/aariStreamSlice";
import store from "store";
import { MessageChain } from "modules/ai/useMessageChain";
import { buffer } from "stream/consumers";
import { useService } from "./ServicesContext";
import BackgroundJobService from "services/BackgroundJobService";
import { addPendingJob } from "slices/pendingJobSlice";

export const pendingExchangeIdKeyPostfix = "-aari-pending-exchange-id";
export const loadingMapKeyPostfix = "-aari-loading-map";
export const pendingChainIndexKeyPostfix = "-aari-pending-chain-index";
export const messageChainsKeyPostfix = "-aari";
export const aariQueryCompletedEvent = "aari-query-completed";
export const aariQueryTokenReceivedEvent = "aari-query-token-received";
export const aiFeedbackKey = "aiFeedback";

interface AariChatContextProps {
  notifyValue: string;
  setNotifyValue: (value: string) => void;
  updateAariChatStorage: (message: {
    error: string;
  } | AariChatMessage) => void;
  startStreaming: (ctx: any) => void;
  stopStreaming: (key: string) => void;
  updateAariChatMessages: (key: string, messages: MessageChain[]) => void;
}

export type StartingAariChatParams = {
  key: string;
  patientId: string;
  prompt: string;
  promptId: string;
  exchangeId: string;
  chainIndex: number|null;
  pendingIndex: number;
}

export const AariChatContext = createContext<AariChatContextProps>({
  notifyValue: "",
  setNotifyValue(_) {},
  updateAariChatStorage: (_: {error: string} | AariChatMessage) => {},
  startStreaming(_) {},
  stopStreaming(_) {},
  updateAariChatMessages(_) {},
});

const FLUSH_THROTTLE_PERIOD_IN_MILLISECONDS = 100;

export const AariChatProvider: React.FC = ({ children }) => {
  const dispatch = useDispatch();
  const { connections } = useContext(SignalRConnectionContext);
  const [notifyValue, setNotifyValue] = useState<string>("");

  const saveInitialAiFeedback = (chatExchangeId: string) => {
    const feedbackState = JSON.parse(sessionStorage.getItem(aiFeedbackKey) ?? "{}");
    const newFeedbackState = {
      ...feedbackState,
      [chatExchangeId]: {
        commentStatus: FeedbackCommentStatus.UNSELECTED,
        voteStatus: FeedbackVoteStatus.UNSELECTED,
        comment: "",
      },
    };
    sessionStorage.setItem(aiFeedbackKey, JSON.stringify(newFeedbackState));
  };

  const updateAariChatMessages = useCallback((key: string, messages: MessageChain[]) => {
    sessionStorage.setItem(key, JSON.stringify(messages));
  }, []);

  const updateAariChatStorage = useCallback(    
    (message: { error: string } | AariChatMessage
    ) => {
      if ("error" in message) {
        console.error(message);
        return;
      }
      if (!message.chatExchangeId) return;

      const sessionStorageData = Object.entries(sessionStorage);
      const pendingExchangeIds = sessionStorageData.filter(
        ([key, value]: [key: string, value: any]) => key.endsWith(pendingExchangeIdKeyPostfix) && value === message.chatExchangeId
      );

      if (pendingExchangeIds.length === 0) return;
      const firstPendingExchangeId = pendingExchangeIds[0];
      const targetPendingExchangeIdKey = firstPendingExchangeId[0];
      const targetKey = targetPendingExchangeIdKey.replace(pendingExchangeIdKeyPostfix, "");

      const targetMessageChainsKey = `${targetKey}${messageChainsKeyPostfix}`;
      const targetLoadingMapKey = `${targetKey}${loadingMapKeyPostfix}`;
      const targetPendingChainIndexKey = `${targetKey}${pendingChainIndexKeyPostfix}`;

      const messageChains = JSON.parse(sessionStorage.getItem(targetMessageChainsKey) ?? "[]");
      const initialTargetLoadingMap = sessionStorage.getItem(targetLoadingMapKey) ?? "{}";
      const initialTargetPendingChainIndex = sessionStorage.getItem(targetPendingChainIndexKey);
      saveInitialAiFeedback(message.chatExchangeId);

      const newLoadingMap = { ...JSON.parse(initialTargetLoadingMap) };
      const pendingChainIndex = initialTargetPendingChainIndex && initialTargetPendingChainIndex !== "null" ? Number(initialTargetPendingChainIndex) : null;
      newLoadingMap[pendingChainIndex ?? messageChains.length - 1] = false;
      sessionStorage.setItem(targetLoadingMapKey, JSON.stringify(newLoadingMap));

      const chainIndex = pendingChainIndex;
      sessionStorage.setItem(targetPendingExchangeIdKey, "");
      sessionStorage.setItem(targetPendingChainIndexKey, "null");

      const indexToUse = chainIndex ?? messageChains.length - 1;
      const newMessageChains = [...messageChains];
      newMessageChains[indexToUse].messages = [
        ...newMessageChains[indexToUse].messages,
        {
          isAari: true,
          timestamp: new Date(),
          message: message.output,
          chatExchangeId: message.chatExchangeId,
        },
      ];
      sessionStorage.setItem(targetMessageChainsKey, JSON.stringify(newMessageChains));

      setNotifyValue(generateUUID());
    },
    [setNotifyValue]
  );

  const abortControllers : Record<string, AbortController> = {};
  const jobService = useService(BackgroundJobService);
  const fetchLastJob = async (key: string) => {
      const latestJob = await jobService.GetLatestJob(key);
      if(latestJob) {
          dispatch(addPendingJob({ 
              key: key, 
              jobId: latestJob.id,
              jobStatus: latestJob.status,
              updatedDate: latestJob.updatedDate,
              progress: latestJob.progress,
          }));
      }
  }

  const stopStreaming = useCallback(async (key: string) => {
    const abortController = abortControllers[key];
    if (abortController) {
      abortController.abort();
      delete abortControllers[key];
    }
     
    dispatch(completeAariStream({ key, }));
    // await fetchLastJob(key);
  }, [dispatch]);

  const activeStreamRef = useRef<Record<string, symbol>>({});

  const startStreaming = useCallback(async (ctx: StartingAariChatParams) => {
    const streamId = Symbol("streamId");
    activeStreamRef.current[ctx.key] = streamId;

    abortControllers[ctx.key]?.abort();
    abortControllers[ctx.key] = new AbortController();
    const params = ctx;

    let abortController = abortControllers[params.key];
    let acc = "";
    try {
      let buffer = "";
      const flush = () => {
        if(buffer.length === 0) return;
        dispatch(updateAariStreamBuffer({ 
            key: params.key, 
            token: buffer, 
            index: params.chainIndex, 
            exchangeId: params.exchangeId,
        }));
        buffer = "";
      }
      // const throttler = setInterval(flush, FLUSH_THROTTLE_PERIOD_IN_MILLISECONDS);
      dispatch(startAariStream({ 
          key: params.key, 
          index: params.chainIndex,
          pendingIndex: params.pendingIndex,
          exchangeId: params.exchangeId,
      }));
      const streamerContext = {
        patientId: params.patientId,
        prompt: params.prompt,
        promptId: params.promptId,
        pendingExchangeId: params.exchangeId,
      }
      let lastFlush = Date.now();
      for await (const tokenObj of aariStreamer(streamerContext, abortController.signal)) {
          if(activeStreamRef.current[params.key] !== streamId) {
              // This means a new stream has been started for the same key, we should stop processing this stream
              break;
          }
          if (tokenObj.type === StreamTokenType.STREAM_COMPLETE) {
              break;
          }            
          buffer += tokenObj.token;
          acc += tokenObj.token;

          const now = Date.now();
          if (now - lastFlush >= FLUSH_THROTTLE_PERIOD_IN_MILLISECONDS) {
              flush();
              lastFlush = now;
          }
      }
      // clearInterval(throttler);
      flush();
    } catch (err) {
        console.error("Stream error:", err);
    } finally {
      if(activeStreamRef.current[params.key] !== streamId) {
        return;
      }
      delete activeStreamRef.current[params.key];
      
      let messagesString = sessionStorage.getItem(params.key);
      let messages: MessageChain[] = messagesString ? JSON.parse(messagesString) : [];
      if (messages.length > 0) {
        const lastChainIndex = params.chainIndex !== null ? params.chainIndex : messages.length - 1;
        const lastChain = messages[lastChainIndex];
        
        if (lastChain && lastChain.messages[lastChain.pointer + 1] && lastChain.messages[lastChain.pointer + 1].isAari) {
          // Update the last Aari message to mark it as complete if needed
          lastChain.messages[lastChain.pointer + 1] = {
            ...lastChain.messages[lastChain.pointer + 1],
            message: acc,
            timestamp: new Date(),
          }            
        } else {
          // Or insert one if we don't have an Aari response at [pointer + 1] position
          lastChain.messages.splice(lastChain.pointer + 1, 0, {
            isAari: true,
            chatExchangeId: params.exchangeId,
            timestamp: new Date(),
            message: acc,
          });
        }
        updateAariChatMessages(params.key, messages);
      }

      stopStreaming(params.key);
    }
  }, [dispatch]);

  useEffect(() => {
    connections["ai"]?.on(aariQueryCompletedEvent, updateAariChatStorage);
    return () => {
      connections["ai"]?.off(aariQueryCompletedEvent, updateAariChatStorage);
    };
  }, [connections, updateAariChatStorage]);

  const contextValue = useMemo(() => ({ 
    notifyValue, 
    setNotifyValue, 
    updateAariChatStorage, 
    startStreaming,
    stopStreaming,
    updateAariChatMessages,
  }), [notifyValue, setNotifyValue, updateAariChatStorage, startStreaming, stopStreaming, updateAariChatMessages,]);
  return <AariChatContext.Provider value={contextValue}>{children}</AariChatContext.Provider>;
};
