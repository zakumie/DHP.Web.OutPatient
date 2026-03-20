import { Severity } from "components/notifications/GeneralSnackBar"
import { FeedbackHoverState, FeedbackState, FeedbackVoteStatus, FeedbackCommentStatus, DOWNVOTE_SCORE, UPVOTE_SCORE } from "constants/aiCostants"
import { AariChatContext, aiFeedbackKey } from "contexts/AariChatContext"
import { isFailedResult, isIdentityError } from "helpers/ErrorsHelper"
import { useAlert } from "hooks/useAlert"
import { useCallback, useContext, useEffect, useRef, useState } from "react"

type FeedbackHoverStateKey = keyof FeedbackHoverState;
type FeedbackStateKey = keyof FeedbackState;

export const useAiFeedback = (feedbackFn: (chatExchangeId: string, feedbackText: string, feedbackScore: number | null, entityId: string | null, additionalInfo: string | null) => Promise<any>, successFn?: (severity: Severity, message: string) => void) => {

    const [feedbackHoverState, setFeedbackHoverState] = useState<Record<string, FeedbackHoverState>>({})
    const initialFeedbackState = sessionStorage.getItem(aiFeedbackKey)
    const [feedbackState, setFeedbackState] = useState<Record<string, FeedbackState>>(initialFeedbackState !== null ? JSON.parse(initialFeedbackState) : {})
    const [feedbackIsSendingState, setFeedbackIsSendingState] = useState<Record<string, boolean>>({})
    const alert = useAlert()

    const { notifyValue } = useContext(AariChatContext)

    useEffect(() => {
        const initialAiFeedback = sessionStorage.getItem(aiFeedbackKey)
        const parsedInitialAiFeedback = initialAiFeedback ? JSON.parse(initialAiFeedback) : []
        setFeedbackState(parsedInitialAiFeedback)
    }, [notifyValue]);

    const addFeedbackHoverStateItem = useCallback((id: string) => {
        setFeedbackHoverState(prev => {
            if (id in prev) {
                return prev; // no change
            }

            return {
                ...prev,
                [id]: {
                    upvoteHover: false,
                    downvoteHover: false,
                    commentHover: false
                }
            };
        });
    }, []);

    const updateFeedbackHoverStateItem = useCallback((id: string, upvoteHover: boolean, downvoteHover: boolean, commentHover: boolean) => {
        setFeedbackHoverState(prevFeedbackHoverState => ({
            ...prevFeedbackHoverState,
            [id]: {
                upvoteHover: upvoteHover,
                downvoteHover: downvoteHover,
                commentHover: commentHover
            }
        }))
    }, [feedbackHoverState])

    const addFeedbackStateItem = useCallback((id: string, commentStatus: FeedbackCommentStatus = FeedbackCommentStatus.UNSELECTED, voteStatus: FeedbackVoteStatus = FeedbackVoteStatus.UNSELECTED, comment: string = "") => {
        setFeedbackState(prevFeedbackState => {
            const newFeedbackState = {
                ...prevFeedbackState,
                [id]: {
                    commentStatus: commentStatus,
                    voteStatus: voteStatus,
                    comment: comment
                }    
            };
            sessionStorage.setItem("aiFeedback", JSON.stringify(newFeedbackState))
            return newFeedbackState;
        })
    }, [])

    const ensureFeedbackStateItem = useCallback((id: string, commentStatus: FeedbackCommentStatus = FeedbackCommentStatus.UNSELECTED, voteStatus: FeedbackVoteStatus = FeedbackVoteStatus.UNSELECTED, comment: string = "") => {
        setFeedbackState(prevFeedbackState => {
            if (id in prevFeedbackState) {
                return prevFeedbackState;
            }

            const newFeedbackState = {
                ...prevFeedbackState,
                [id]: {
                    commentStatus,
                    voteStatus,
                    comment
                }
            };
            sessionStorage.setItem("aiFeedback", JSON.stringify(newFeedbackState))
            return newFeedbackState;
        })
    }, [])

    const addFeedbackIsSendingStateItem = useCallback((id: string) => {
        setFeedbackIsSendingState(prevIsSendingState => {
            if(id in prevIsSendingState) {
                return prevIsSendingState;
            }
            return {
                ...prevIsSendingState,
                [id]: false
            };
        });
    }, []);

    const updateFeedbackIsSendingStateItem = useCallback((id: string, isSending: boolean) => {
        if (!(id in feedbackIsSendingState)) {
            setFeedbackIsSendingState(prevIsSendingState => ({
                ...prevIsSendingState,
                [id]: isSending
            }))
        }
    }, [feedbackIsSendingState])

    const onMouseAction = useCallback((id: string, property: FeedbackHoverStateKey, value: FeedbackHoverState[FeedbackHoverStateKey]) => {
        if (id in feedbackHoverState) {
            setFeedbackHoverState(prevFeedbackHoverState => ({
                ...prevFeedbackHoverState,
                [id]: {
                    ...prevFeedbackHoverState[id],
                    [property]: value
                }
            }))
        }
    }, [feedbackHoverState])

    const onFeedbackAction = useCallback(async (id: string, property: FeedbackStateKey, value: FeedbackState[FeedbackStateKey], chatExchangeId?: string, entityId?: string | null, additionalInfo?: string|null, callback?: () => Promise<void>) => {
        if (id in feedbackState) {
            setFeedbackState(prevFeedbackState => {
                const newFeedbackState = {
                    ...prevFeedbackState,
                    [id]: {
                        ...prevFeedbackState[id],
                        [property]: value
                    }        
                }
                sessionStorage.setItem("aiFeedback", JSON.stringify(newFeedbackState))
                return newFeedbackState
            });
            setFeedbackHoverState(prevFeedbackHoverState => ({
                ...prevFeedbackHoverState,
                [id]: {
                    upvoteHover: false,
                    downvoteHover: false,
                    commentHover: false
                }
            }));
            if (chatExchangeId !== undefined) {
                const alertFn = successFn ?? alert
                if (property === "commentStatus" && value === FeedbackCommentStatus.SUBMITTED) {
                    updateFeedbackIsSendingStateItem(id, true)
                    try {
                        const scoreValue = feedbackState[id].voteStatus === FeedbackVoteStatus.UPVOTE ? UPVOTE_SCORE : feedbackState[id].voteStatus === FeedbackVoteStatus.DOWNVOTE ? DOWNVOTE_SCORE : null;
                        const feedbackResult = await feedbackFn(chatExchangeId, feedbackState[id].comment, scoreValue, entityId ?? null, additionalInfo ?? null);
                        if(isFailedResult(feedbackResult)) {
                            throw feedbackResult;
                        }
                        alertFn(Severity.Success, "Feedback sent with success.")
                        if (callback) {
                            await callback()
                        }
                    } catch (e: any) {
                        const errorData = e.response?.data;
                        alertFn(Severity.Error, isFailedResult(errorData) ? errorData.errors.map(err => err.description).join(", ") : String(errorData ?? "An error occurred."))
                        setFeedbackState(prevFeedbackState => {
                            const newFeedbackState = {
                                ...prevFeedbackState,
                                [id]: {
                                    ...prevFeedbackState[id],
                                    [property]: FeedbackCommentStatus.UNSELECTED
                                }
                            }
                            sessionStorage.setItem("aiFeedback", JSON.stringify(newFeedbackState))
                            return newFeedbackState
                        })
                    } finally {
                        updateFeedbackIsSendingStateItem(id, false)
                    }
                } else if (property === "voteStatus" && value === FeedbackVoteStatus.UPVOTE) {
                    updateFeedbackIsSendingStateItem(id, true)
                    try {
                        const scoreValue = value === FeedbackVoteStatus.UPVOTE ? UPVOTE_SCORE : value === FeedbackVoteStatus.DOWNVOTE ? DOWNVOTE_SCORE : null;
                        const feedbackResult = await feedbackFn(chatExchangeId, feedbackState[id].comment, scoreValue, entityId ?? null, additionalInfo ?? null);
                        if(isFailedResult(feedbackResult)) {
                            throw feedbackResult;
                        }
                        alertFn(Severity.Success, "Feedback sent with success.")
                        if (callback) {
                            await callback()
                        }
                    } catch (e: any) {
                        const errorData = e.response?.data;
                        alertFn(Severity.Error, isFailedResult(errorData) ? errorData.errors.map(err => err.description).join(", ") : String(errorData ?? "An error occurred."))
                        setFeedbackState(prevFeedbackState => {
                            const newFeedbackState = {
                                ...prevFeedbackState,
                                [id]: {
                                    ...prevFeedbackState[id],
                                    [property]: FeedbackVoteStatus.UNSELECTED
                                }
                            }
                            sessionStorage.setItem("aiFeedback", JSON.stringify(newFeedbackState))
                            return newFeedbackState
                        })
                    } finally {
                        updateFeedbackIsSendingStateItem(id, false)
                    }
                }
            }
        }
    }, [alert, feedbackFn, updateFeedbackIsSendingStateItem, feedbackState])

    const resetFeedbackAction = useCallback((id: string) => {
        setFeedbackState(prevFeedbackState => {
            const newFeedbackState = {
                ...prevFeedbackState,
                [id]: {
                    commentStatus: FeedbackCommentStatus.UNSELECTED,
                    voteStatus: FeedbackVoteStatus.UNSELECTED,
                    comment: ""
                }
            }
            sessionStorage.setItem("aiFeedback", JSON.stringify(newFeedbackState))
            return newFeedbackState
        })
        setFeedbackHoverState(prevFeedbackHoverState => ({
            ...prevFeedbackHoverState,
            [id]: {
                upvoteHover: false,
                downvoteHover: false,
                commentHover: false
            }
        }))
    }, [])

    return {
        feedbackHoverState, 
        addFeedbackHoverStateItem,
        onMouseAction,
        feedbackState,
        addFeedbackStateItem,
        ensureFeedbackStateItem,
        updateFeedbackHoverStateItem,
        onFeedbackAction,
        resetFeedbackAction,
        addFeedbackIsSendingStateItem
    }

}