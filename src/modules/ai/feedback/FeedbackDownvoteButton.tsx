import { FeedbackHoverState, FeedbackState, FeedbackVoteStatus } from "constants/aiConstants";
// Downvote Icons
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined'
import ThumbDownIcon from '@mui/icons-material/ThumbDown'

interface FeedbackDownvoteButtonProps {
    feedbackState: Record<string, FeedbackState>
    feedbackHoverState: Record<string, FeedbackHoverState>
    id: string;
    onMouseAction: (id: string, property: keyof FeedbackHoverState, value: FeedbackHoverState[keyof FeedbackHoverState]) => void;
    onFeedbackAction: (id: string, property: keyof FeedbackState, value: FeedbackState[keyof FeedbackState], chatExchangeId?: string, entityId?: string | null, additionalInfo?: string | null, callback?: () => Promise<void>) => Promise<void>;
}

export const FeedbackDownvoteButton = ({feedbackState, feedbackHoverState, id, onMouseAction, onFeedbackAction}: FeedbackDownvoteButtonProps) => (

    <div
        style={{ 
            marginRight: "7px", 
            cursor: feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? "inherit" : "pointer" 
        }}
        onMouseOver={feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(id, "downvoteHover", true)}
        onMouseOut={feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(id, "downvoteHover", false)}
        onClick={feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onFeedbackAction(id, "voteStatus", FeedbackVoteStatus.DOWNVOTE)}
    >
        {
            feedbackHoverState[id].downvoteHover ? 
            <ThumbDownIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#B1BFDB" }} /> :
            feedbackState[id].voteStatus === FeedbackVoteStatus.DOWNVOTE ? <ThumbDownIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#5B697E" }}/> : <ThumbDownOutlinedIcon sx={{ width: "16px", height: "16px", color: "#6B7A99" }}/>
        }                                                            
    </div>

)