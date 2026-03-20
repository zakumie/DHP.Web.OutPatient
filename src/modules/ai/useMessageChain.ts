import { Severity } from "components/notifications/GeneralSnackBar";
import { FeedbackCommentStatus, FeedbackVoteStatus } from "constants/aiConstants";
import { 
    AariChatContext,
    aariQueryCompletedEvent, 
    loadingMapKeyPostfix, 
    pendingChainIndexKeyPostfix, 
    pendingExchangeIdKeyPostfix, 
    StartingAariChatParams} from "contexts/AariChatContext";
import { SignalRConnectionContext } from "contexts/SignalRConnectionContext";
import { generateUUID } from "helpers/GlobalHelper";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useService } from "contexts/ServicesContext";
import BackgroundJobService, { JobStatusInfo } from "services/BackgroundJobService";
import ChatboxService, {  } from "services/ChatbotService";
import { ChatMessage as AariChatMessage } from "services/ChatbotService";
import { addPendingJob, removePendingJob, selectPendingJob } from "slices/pendingJobSlice";
import { 
    selectAariStream, 
} from "slices/aariStreamSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "reducers";
import moment from "moment";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";

type ChatMessage = {
    isAari: boolean;
    timestamp: Date;
    message: string;
    chatExchangeId: string | null;
    promptId?: string | null;
}

export type MessageChain = {
    messages: ChatMessage[]
    pointer: number
}

type EditingStateObject = {
    editing: boolean;
    value: string;
}

type JobPollTimers = {
    intervalId: NodeJS.Timeout;
    timeoutId: NodeJS.Timeout;
}

export const useMessageChain = (
    targetKey: string, 
    userId: string, 
    patientId: string, 
    chatbotService: ChatboxService, 
    showSnackBar: (severity: Severity, message: string) => void, 
    ensureFeedbackStateItem: (id: string, commentStatus?: FeedbackCommentStatus, voteStatus?: FeedbackVoteStatus, comment?: string) => void, 
    addFeedbackHoverStateItem: (id: string) => void, 
    addFeedbackIsSendingStateItem: (id: string) => void
) => {
    const [hasAariStreamingPermission] = useCheckUserPermissions(["AARI_STREAMING"]);
    const dispatch = useDispatch();

    const activeAariStream = useSelector((state: RootState) => selectAariStream(state, targetKey));
    const pendingJob = useSelector((state: RootState) => selectPendingJob(state, targetKey));
    
    const [editingState, setEditingState] = useState<EditingStateObject[]>([])
    const [messageChains, setMessageChains] = useState<MessageChain[]>(() => { 
        const initialChains = sessionStorage.getItem(targetKey);
        const parsedChains = initialChains ? JSON.parse(initialChains) : [];

        return parsedChains;
    });

    const targetLoadingMapKey = useMemo(() => `${userId}-${patientId}${loadingMapKeyPostfix}`, [userId, patientId])
    const targetPendingExchangeIdKey = useMemo(() => `${userId}-${patientId}${pendingExchangeIdKeyPostfix}`, [userId, patientId])
    const targetPendingChainIndexKey = useMemo(() => `${userId}-${patientId}${pendingChainIndexKeyPostfix}`, [userId, patientId])

    const initialTargetPendingChainIndex = sessionStorage.getItem(targetPendingChainIndexKey)
    const initialTargetLoadingMap = sessionStorage.getItem(targetLoadingMapKey)

    const [pendingChainIndex, setPendingChainIndex] = useState(initialTargetPendingChainIndex && initialTargetPendingChainIndex !== "null" ? Number(initialTargetPendingChainIndex) : null)
    const [isLoadingMap, setIsLoadingMap] = useState<Record<string, boolean>>(initialTargetLoadingMap ? JSON.parse(initialTargetLoadingMap) : {})
    const handleSetLoading = (pendingChainIndexToUse: number, value: boolean) => {
        setIsLoadingMap(prevLoadingMap => {
            const newLoadingMap = {...prevLoadingMap}
            newLoadingMap[pendingChainIndexToUse] = value
            sessionStorage.setItem(targetLoadingMapKey, JSON.stringify(newLoadingMap));
            return newLoadingMap
        })
    }

    /** STREAMING */
    let abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        const isLoadingMapFromSession = initialTargetLoadingMap ? JSON.parse(initialTargetLoadingMap) : {}
        setIsLoadingMap(isLoadingMapFromSession);
    }, [initialTargetLoadingMap, ]);

    const pollingRefs = useRef<Record<string, JobPollTimers>>({});
    const aiService = useService(BackgroundJobService);

    const { 
        updateAariChatStorage, 
        setNotifyValue, 
        startStreaming, 
        stopStreaming: stopAariStreaming,
        updateAariChatMessages,
    } = useContext(AariChatContext);

    const startPollingForJob = (jobId: string) => {
        const intervalId = setInterval(() => checkJobStatus(jobId), 30_000);
        const timeoutId = setTimeout(() => {
            stopPolling(jobId);
            handleAariQueryCompletion({error: "No response came back in time."})
            updateAariChatStorage({error: "No response came back in time."})
        }, 180_000);
        pollingRefs.current[jobId] = { intervalId, timeoutId };
    };
    
    const checkJobStatus = async (jobId: string) => {
        try {
            const response = await aiService.GetJobStatusByJobId<AariChatMessage | string>(jobId);
            if (response && typeof response !== "string") {
                stopPolling(jobId);
                handleAariQueryCompletion(response);
                updateAariChatStorage(response);

                onPushStreamMessage({ isAari: true, message: response.output, chatExchangeId: response.chatExchangeId, timestamp: new Date(), }, pendingChainIndex ?? messageChains.length - 1);
            }
        } catch (error: any) {
            stopPolling(jobId);
            handleAariQueryCompletion({error: error.response.data})
            updateAariChatStorage({error: error.response.data})
        } finally {
            handleSetLoading(messageChains.length, false);
        }
    };

    const stopPolling = (jobId: string) => {
        const timers = pollingRefs.current[jobId];
        if (timers) {
            clearInterval(timers.intervalId);
            clearTimeout(timers.timeoutId);
            delete pollingRefs.current[jobId];
        }
    };

    useEffect(() => {
        return () => {
        // Clean up all polling timers on unmount
            const refs = pollingRefs.current;
            Object.values(refs).forEach(({ intervalId, timeoutId }) => {
                clearInterval(intervalId);
                clearTimeout(timeoutId);
            });
        };
    }, []);

    const isLoading = useMemo(() => {
        const result = Object.values(isLoadingMap).some(value => value);
        return result;
    } , [isLoadingMap]);

    const [pendingExchangeId, setPendingExchangeId] = useState<string | null>(null);

    const { connections } = useContext(SignalRConnectionContext);

    const handleAddPrompt = useCallback(async (prompt: string, promptId: string | null = null, chainIndex: number | null = null, chatExchangeId: string | null = null, isAari: boolean = false) => {
        if(isAari) return;

        onPushMessage({ 
            isAari: false, 
            message: prompt, 
            promptId, 
            chatExchangeId, 
            timestamp: new Date(), 
            }, 
            chainIndex
        );
        
        const pendingChainIndexToUse = chainIndex ?? messageChains.length
        let job: JobStatusInfo;
        try {
            job = await aiService.CreateJob({
                jobType: "aari",
                key: targetKey,
            });
            dispatch(addPendingJob({ key: targetKey, jobId: job.id, jobStatus: job.status, }));
        } catch (error) {
            console.error("Error creating job:", error);
            showSnackBar(Severity.Error, "Failed to create AI job.");
            handleSetLoading(pendingChainIndexToUse, false);
            return;
        }
        
        setPendingChainIndex(pendingChainIndexToUse);
        handleSetLoading(pendingChainIndexToUse, true);
        
        const _pendingExchangeId = job.id;
        sessionStorage.setItem(targetPendingExchangeIdKey, _pendingExchangeId)
        sessionStorage.setItem(targetPendingChainIndexKey, `${pendingChainIndexToUse}`);
        
        await chatbotService.SendAariChatMessage(prompt, patientId, null, promptId, _pendingExchangeId);
        startPollingForJob(_pendingExchangeId);
        setPendingExchangeId(_pendingExchangeId);

        setNotifyValue(generateUUID());
    }, [messageChains.length, chatbotService, patientId, targetKey, targetLoadingMapKey, targetPendingChainIndexKey, targetPendingExchangeIdKey, setNotifyValue, userId])

    const handleAariQueryCompletion = useCallback(async(message: { error: string } | AariChatMessage) => {
        if ("error" in message) {
            console.log(message)
            showSnackBar(Severity.Error, message.error as string);
        } else if (!message.chatExchangeId) {
            const t = message ? message.toString() : "Response received from AI Chat";
            showSnackBar(Severity.Warning, t);
        }
        if(pendingJob?.jobId !== (message as AariChatMessage).chatExchangeId) return; // this means the completed job is not the one we are currently waiting for
        if(pendingChainIndex != null) {
            handleSetLoading(pendingChainIndex, false);
            const chatMessage = message as AariChatMessage;
            onPushStreamMessage({ 
                isAari: true, 
                message: chatMessage.output, 
                chatExchangeId: chatMessage.chatExchangeId, 
                timestamp: new Date(), 
                }, 
                pendingChainIndex ?? messageChains.length - 1
            );
        }

        const chatMessage = message as AariChatMessage;
        if(chatMessage.chatExchangeId) {
            stopPolling(chatMessage.chatExchangeId);
        }
        
        sessionStorage.setItem(targetPendingExchangeIdKey, "");
        sessionStorage.setItem(targetPendingChainIndexKey, "null");
        dispatch(removePendingJob({ key: targetKey }));
        setNotifyValue(generateUUID());
    }, [targetLoadingMapKey, pendingChainIndex, messageChains.length]);

    useEffect(() => {
        connections["ai"]?.on(aariQueryCompletedEvent, handleAariQueryCompletion)
        return () => {
            connections["ai"]?.off(aariQueryCompletedEvent, handleAariQueryCompletion)
        }
    }, [connections, handleAariQueryCompletion])

    // Preload Hover State for Message Chains
    useEffect(() => {
        if (messageChains.length > 0) {
            const newEditingState: EditingStateObject[] = []
            for (const chain of messageChains) {
                newEditingState.push({
                    editing: false,
                    value: ""
                })
                for (const message of chain.messages) {
                    if (message.isAari && message.chatExchangeId !== null) {
                        ensureFeedbackStateItem(message.chatExchangeId)
                        addFeedbackHoverStateItem(message.chatExchangeId)
                        addFeedbackIsSendingStateItem(message.chatExchangeId)
                    }            
                }    
            }
            setEditingState(newEditingState)
        }
    }, [messageChains, ensureFeedbackStateItem, addFeedbackHoverStateItem, addFeedbackIsSendingStateItem])

    const onCancelEdit = (chainIndex: number) => {
        setEditingState(prevEditingState => {
            const newEditingState = [...prevEditingState]
            newEditingState[chainIndex] = {
                ...newEditingState[chainIndex],
                editing: false,
                value: ""
            }
            return newEditingState
        })
    }

    const onPushMessage = (message: ChatMessage, chainIndex: number | null = null) => {
        const messageToAdd: ChatMessage = { ...message, };
        const newMessageChains = [...messageChains];
        if (chainIndex === null || chainIndex >= newMessageChains.length) {
            newMessageChains.push({
                messages: [messageToAdd],
                pointer: 0,
            });
        } else {
            newMessageChains[chainIndex].pointer = newMessageChains[chainIndex].messages.length
            newMessageChains[chainIndex].messages = [
                ...newMessageChains[chainIndex].messages,
                messageToAdd
            ]
        }
        updateAariChatMessages(targetKey, newMessageChains);
        setMessageChains(newMessageChains);
        if (chainIndex === null) {
            setEditingState(prevEditingState => (
                [
                    ...prevEditingState,
                    {
                        editing: false,
                        value: ""
                    }
                ]
            ))
        } else {
            onCancelEdit(chainIndex)
        }
    }

    const onPushStreamMessage = (message: ChatMessage, chainIndex: number | null = null) => {
        if(message.message == null || message.message === "") return;

        const _messageChains = messageChains;
        const newMessageChains: MessageChain[] = [..._messageChains]
        const indexToUse = chainIndex ?? newMessageChains.length - 1;
        let shouldInitializeFeedback = false;

        // Guard against race where streaming starts before the chain state is committed
        if (newMessageChains.length === 0 || indexToUse >= newMessageChains.length) {
            const newMessageChain = {
                messages: [message],
                pointer: 0
            } as MessageChain;
            newMessageChains.push(newMessageChain);
            shouldInitializeFeedback = true;
        } else if (newMessageChains[indexToUse].messages.length === 0 || !newMessageChains[indexToUse].messages[newMessageChains[indexToUse].messages.length - 1].isAari) {
            newMessageChains[indexToUse].messages.push(message);
            shouldInitializeFeedback = true;
        } else if(newMessageChains[indexToUse].messages[newMessageChains[indexToUse].messages.length - 1].isAari){
            newMessageChains[indexToUse].messages[newMessageChains[indexToUse].messages.length - 1].message = message.message;
        }

        if (shouldInitializeFeedback && message.isAari && message.chatExchangeId !== null) {
            ensureFeedbackStateItem(message.chatExchangeId)
            addFeedbackHoverStateItem(message.chatExchangeId)
            addFeedbackIsSendingStateItem(message.chatExchangeId)
        }

        updateAariChatMessages(targetKey, newMessageChains);
        setMessageChains(newMessageChains);
        setNotifyValue(generateUUID());
    }            

    useEffect(() => {
        if (!hasAariStreamingPermission) return; // stop is supposed to support streaming operation only and we don't wan tto react in there's no streaming
        if (activeAariStream) {
            onPushStreamMessage( { 
                isAari: true, 
                message: activeAariStream.buffer, 
                chatExchangeId: activeAariStream.exchangeId, 
                timestamp: moment(activeAariStream.lastUpdatedDate).toDate(),
                }, 
                activeAariStream.index
            );
            handleSetLoading(activeAariStream.pendingIndex, true);
        } else if (activeAariStream == null) {
            // stream has ended, do any finalization if needed
            stopStreaming();
        }
    }, [activeAariStream]);

    const handlePointerMovement = (chainIndex: number, adjustment: number) => {
        try {
            // we need to move to the NEXT or PREVIOUS non-AARI message in the chain without out-of-bounds
            const adjustmentSign = Math.sign(adjustment);
            const messages = messageChains[chainIndex].messages;
            let currentPointer = messageChains[chainIndex].pointer;

            for(let i = currentPointer + adjustmentSign; i >= 0 && i < messages.length; i += adjustmentSign) {
                if(!messages[i].isAari) {
                    currentPointer = i;
                    break;
                }
            }
            if(currentPointer === messageChains[chainIndex].pointer) {
                return; // no need to pointer change. No AARI element found in the direction
            }

            setMessageChains(prevChain => {
                const currentChain = [...prevChain]
                currentChain[chainIndex].pointer = currentPointer;
                return currentChain;
            });
        } catch (error) {
            console.error("Pointer movement error:", error);
        }
    }

    const onToggleEdit = (chainIndex: number) => {
        setEditingState(prevEditingState => {
            const newEditingState = [...prevEditingState]
            newEditingState[chainIndex] = {
                ...newEditingState[chainIndex],
                value: prevEditingState[chainIndex].editing ? "" : messageChains[chainIndex].messages[messageChains[chainIndex].pointer].message,
                editing: !prevEditingState[chainIndex].editing
            }
            return newEditingState
        })
    }

    const onEditTextChange = (newValue: string, chainIndex: number) => {
        setEditingState(prevEditingState => {
            const newEditingState = [...prevEditingState]
            newEditingState[chainIndex].value = newValue
            return newEditingState
        })
    }

    const addPromptId = (chainIndex: number, promptId: string) => {
        setMessageChains(prevChain => {
            const currentChain = [...prevChain]
            currentChain[chainIndex].messages[currentChain[chainIndex].pointer] = {
                ...currentChain[chainIndex].messages[currentChain[chainIndex].pointer],
                promptId: promptId
            }
            updateAariChatMessages(targetKey, currentChain);
            return currentChain
        })
    }

    const handleAddStreamingPrompt = useCallback(async (prompt: string, promptId: string | null = null, chainIndex: number | null = null, chatExchangeId: string | null = null, _isAari: boolean = false) => {
        // User-originated prompt must always be a non-AARI message
        onPushMessage( { isAari: false, message: prompt, promptId, chatExchangeId, timestamp: new Date(), }, chainIndex);

        const pendingChainIndexToUse = chainIndex ?? messageChains.length;
        
        let job: JobStatusInfo;
        try {
            job = await aiService.CreateJob({
                jobType: "aari",
                key: targetKey,
            });
            dispatch(addPendingJob({ key: targetKey, jobId: job.id, jobStatus: job.status, }));
        } catch (error) {
            console.error("Error creating job:", error);
            showSnackBar(Severity.Error, "Failed to create AI job.");
            handleSetLoading(pendingChainIndexToUse, false);
            return;
        }

        setPendingChainIndex(pendingChainIndexToUse);
        handleSetLoading(pendingChainIndexToUse, true);

        const pendingExchangeId = job.id;
        sessionStorage.setItem(targetPendingExchangeIdKey, pendingExchangeId);
        sessionStorage.setItem(targetPendingChainIndexKey, `${pendingChainIndexToUse}`)
        abortControllerRef.current = new AbortController();

        const startParams: StartingAariChatParams = {
            key: targetKey,
            patientId,
            prompt,
            promptId : promptId ?? generateUUID(),
            exchangeId: pendingExchangeId,
            chainIndex: chainIndex,
            pendingIndex: pendingChainIndexToUse,
        };
        startStreaming(startParams);
    }, [messageChains.length, chatbotService, patientId, targetKey, targetLoadingMapKey, targetPendingChainIndexKey, targetPendingExchangeIdKey, setNotifyValue, userId, startStreaming])

    /** STREAMING **/
    const stopStreaming = useCallback(() => {
        // Stop all active polling timers and cancel the associated jobs (non-streaming path)
        Object.keys(pollingRefs.current).forEach(jobId => {
            stopPolling(jobId);
            aiService.CancelJob(jobId);
        });
        setIsLoadingMap({});
        sessionStorage.setItem(targetLoadingMapKey, JSON.stringify({}));
        dispatch(removePendingJob({ key: targetKey }));
        if(pendingExchangeId) {
            aiService.CancelJob(pendingExchangeId);
        }
        stopAariStreaming(targetKey);
    }, []);
    
    return {
        editingState, 
        messageChains, 
        isLoading, 
        isLoadingMap, 
        handleAddPrompt, 
        handlePointerMovement, 
        onToggleEdit, 
        onEditTextChange, 
        onCancelEdit, 
        addPromptId, 
        handleAddStreamingPrompt, 
        stopStreaming
    }
}
