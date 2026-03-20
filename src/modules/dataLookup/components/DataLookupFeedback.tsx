import { memo, useEffect } from 'react';
// Upvote Icons
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
// Downvote Icons
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined'
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
// Comment Icons
import TextsmsOutlinedIcon from '@mui/icons-material/TextsmsOutlined';
import TextsmsIcon from '@mui/icons-material/Textsms';

import DataLookupService, { TDataLookupFeedbackRecord } from 'services/DataLookupService';

import { useService } from "contexts/ServicesContext";
import { useAiFeedback } from "modules/ai/feedback";

// assets
import commentSubmitted from "assets/images/aari/commentSubmitted.svg"

import { FeedbackVoteStatus, FeedbackCommentStatus } from "constants/aiCostants"

type TDataLookupFeedbackProps = {
    section: string,
    exchangeId: string,
    feedbacks: TDataLookupFeedbackRecord[]
}

const DataLookupFeedback = ({
    section,
    exchangeId,
    feedbacks,
}:TDataLookupFeedbackProps) => {
    const dataLookupService = useService(DataLookupService);
    const { 
        feedbackHoverState, 
        addFeedbackHoverStateItem, 
        onMouseAction, 
        feedbackState, 
        addFeedbackStateItem, 
        onFeedbackAction
    } = useAiFeedback(dataLookupService.SendDataLookupFeedback);

    useEffect(() => {
        if (feedbacks.length) {
            const comment = feedbacks.find(f => f.feedbackText.length > 0)
            const vote = feedbacks.find(f => (f.feedbackScore === 0 || f.feedbackScore === 1) && f.feedbackText.length === 0)
            addFeedbackStateItem(
                `dataLookup-${section}`,
                comment ? FeedbackCommentStatus.SUBMITTED : FeedbackCommentStatus.UNSELECTED,
                vote
                    ? vote.feedbackScore === 1
                        ? FeedbackVoteStatus.UPVOTE
                        : FeedbackVoteStatus.DOWNVOTE
                    : FeedbackVoteStatus.UNSELECTED,
                comment ? comment.feedbackText : "")
        } else {
            addFeedbackStateItem(`dataLookup-${section}`)
        }
        addFeedbackHoverStateItem(`dataLookup-${section}`)
    }, [feedbacks, section]);

    if(!feedbackState[`dataLookup-${section}`] || !feedbackHoverState[`dataLookup-${section}`]) {
        return null;
    }

    return (
        <>
            <div className="d-flex ms-2">
                <div
                    style={{ 
                        marginRight: "7px", 
                        cursor: feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? "inherit" : "pointer"
                    }}
                    onMouseOver={feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(`dataLookup-${section}`, "upvoteHover", true)}
                    onMouseOut={feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(`dataLookup-${section}`, "upvoteHover", false)}
                    onClick={feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onFeedbackAction(`dataLookup-${section}`, "voteStatus", FeedbackVoteStatus.UPVOTE, exchangeId)}
                >
                    {feedbackHoverState[`dataLookup-${section}`].upvoteHover
                        ? <ThumbUpIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#B1BFDB" }}/>
                        : feedbackState[`dataLookup-${section}`].voteStatus === FeedbackVoteStatus.UPVOTE
                            ? <ThumbUpIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#5B697E" }}/>
                            : <ThumbUpOutlinedIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#6B7A99" }}/>
                    }
                </div>

                <div
                    style={{ 
                        marginRight: "7px", 
                        cursor: feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? "inherit" : "pointer" 
                    }}
                    onMouseOver={feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(`dataLookup-${section}`, "downvoteHover", true)}
                    onMouseOut={feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(`dataLookup-${section}`, "downvoteHover", false)}
                    onClick={feedbackState[`dataLookup-${section}`].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onFeedbackAction(`dataLookup-${section}`, "voteStatus", FeedbackVoteStatus.DOWNVOTE, exchangeId)}
                >
                    {feedbackHoverState[`dataLookup-${section}`].downvoteHover
                        ?  <ThumbDownIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#B1BFDB" }} />
                        : feedbackState[`dataLookup-${section}`].voteStatus === FeedbackVoteStatus.DOWNVOTE
                            ? <ThumbDownIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#5B697E" }}/>
                            : <ThumbDownOutlinedIcon sx={{ width: "16px", height: "16px", color: "#6B7A99" }}/>
                    }
                </div>

                <div
                    style={{ cursor: feedbackState[`dataLookup-${section}`].commentStatus !== FeedbackCommentStatus.UNSELECTED ? "inherit" : "pointer" }}
                    onMouseOver={feedbackState[`dataLookup-${section}`].commentStatus !== FeedbackCommentStatus.UNSELECTED ? undefined : () => onMouseAction(`dataLookup-${section}`, "commentHover", true)}
                    onMouseOut={feedbackState[`dataLookup-${section}`].commentStatus !== FeedbackCommentStatus.UNSELECTED ? undefined : () => onMouseAction(`dataLookup-${section}`, "commentHover", false)}
                    onClick={feedbackState[`dataLookup-${section}`].commentStatus !== FeedbackCommentStatus.UNSELECTED ? undefined : () => onFeedbackAction(`dataLookup-${section}`, "commentStatus", FeedbackCommentStatus.SELECTED)}
                >
                    {feedbackHoverState[`dataLookup-${section}`].commentHover
                        ? <TextsmsIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#B1BFDB" }}/>
                        : feedbackState[`dataLookup-${section}`].commentStatus === FeedbackCommentStatus.SELECTED
                            ? <TextsmsOutlinedIcon sx={{ width: "25px", height: "16px", color: "#0070E4" }} />
                            : feedbackState[`dataLookup-${section}`].commentStatus === FeedbackCommentStatus.SUBMITTED
                                ? <img src={commentSubmitted} alt="Comment Submitted"/>
                                : <TextsmsOutlinedIcon sx={{ width: "16px", height: "16px", color: "#6B7A99" }}/>
                    }
                </div>
            </div>

            {feedbackState[`dataLookup-${section}`].commentStatus === FeedbackCommentStatus.SELECTED &&
                <div className="d-flex ms-2">
                    <div className="d-flex" style={{ marginLeft: "auto", width: 250, position: "relative" }}>
                        <input 
                            value={feedbackState[`dataLookup-${section}`].comment} 
                            style={{ padding: "6px 56px 6px 10px"}} 
                            onChange={(e) => onFeedbackAction(`dataLookup-${section}`, "comment", e.target.value)}
                            className="rounded data-lookup-feedback-input w-100"
                            maxLength={1024}
                            id={exchangeId}
                        />
                        <span className="aari-feedback-comment-submit" onClick={() => onFeedbackAction(`dataLookup-${section}`, "commentStatus", FeedbackCommentStatus.SUBMITTED, exchangeId)}>Submit</span>
                    </div>
                </div>
            }
        </>
    )
}

export default memo(DataLookupFeedback)
