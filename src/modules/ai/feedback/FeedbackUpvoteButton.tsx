import { FeedbackHoverState, FeedbackState, FeedbackVoteStatus } from "constants/aiConstants";
// Upvote Icons
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import ThumbUpIcon from '@mui/icons-material/ThumbUp';

interface FeedbackUpvoteButtonProps {
    feedbackState: Record<string, FeedbackState>
    feedbackHoverState: Record<string, FeedbackHoverState>
    id: string;
    onMouseAction: (id: string, property: keyof FeedbackHoverState, value: FeedbackHoverState[keyof FeedbackHoverState]) => void;
    onFeedbackAction: () => Promise<void>;
}

export const FeedbackUpvoteButton = ({feedbackState, feedbackHoverState, id, onMouseAction, onFeedbackAction}: FeedbackUpvoteButtonProps) => (
    <div
        style={{ 
            marginRight: "7px", 
            cursor: feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? "inherit" : "pointer"
        }}
        onMouseOver={feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(id, "upvoteHover", true)}
        onMouseOut={feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : () => onMouseAction(id, "upvoteHover", false)}
        onClick={feedbackState[id].voteStatus !== FeedbackVoteStatus.UNSELECTED ? undefined : onFeedbackAction}
    >
        {
            feedbackHoverState[id].upvoteHover ? 
            <ThumbUpIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#B1BFDB" }}/> :
            feedbackState[id].voteStatus === FeedbackVoteStatus.UPVOTE ? <ThumbUpIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#5B697E" }}/> : <ThumbUpOutlinedIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#6B7A99" }}/>
        }
    </div>
)