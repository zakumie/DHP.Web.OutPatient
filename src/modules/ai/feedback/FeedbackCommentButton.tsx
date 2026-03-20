import { FeedbackCommentStatus, FeedbackHoverState, FeedbackState } from "constants/aiConstants";
// Comment Icons
import TextsmsOutlinedIcon from '@mui/icons-material/TextsmsOutlined';
import TextsmsIcon from '@mui/icons-material/Textsms';
import commentSubmitted from "assets/images/aari/commentSubmitted.svg"

interface FeedbackCommentButtonProps {
    feedbackState: Record<string, FeedbackState>
    feedbackHoverState: Record<string, FeedbackHoverState>
    id: string;
    onMouseAction: (id: string, property: keyof FeedbackHoverState, value: FeedbackHoverState[keyof FeedbackHoverState]) => void;
    onFeedbackAction: (id: string, property: keyof FeedbackState, value: FeedbackState[keyof FeedbackState], chatExchangeId?: string, entityId?: string | null, additionalInfo?: string | null, callback?: () => Promise<void>) => Promise<void>;
}

export const FeedbackCommentButton = ({feedbackState, feedbackHoverState, id, onMouseAction, onFeedbackAction}: FeedbackCommentButtonProps) => (
 
    <div
        style={{ cursor: feedbackState[id].commentStatus !== FeedbackCommentStatus.UNSELECTED ? "inherit" : "pointer" }}
        onMouseOver={feedbackState[id].commentStatus !== FeedbackCommentStatus.UNSELECTED ? undefined : () => onMouseAction(id, "commentHover", true)}
        onMouseOut={feedbackState[id].commentStatus !== FeedbackCommentStatus.UNSELECTED ? undefined : () => onMouseAction(id, "commentHover", false)}
        onClick={feedbackState[id].commentStatus !== FeedbackCommentStatus.UNSELECTED ? undefined : () => onFeedbackAction(id, "commentStatus", FeedbackCommentStatus.SELECTED)}
    >
        {
            feedbackHoverState[id].commentHover ? 
            <TextsmsIcon sx={{ width: "16px", height: "16px" }} style={{ color: "#B1BFDB" }}/> :
            feedbackState[id].commentStatus === FeedbackCommentStatus.SELECTED ? <TextsmsOutlinedIcon sx={{ width: "25px", height: "16px", color: "#0070E4" }} /> : 
            feedbackState[id].commentStatus === FeedbackCommentStatus.SUBMITTED ? <img src={commentSubmitted} alt="Comment Submitted"/> : <TextsmsOutlinedIcon sx={{ width: "16px", height: "16px", color: "#6B7A99" }}/>
        }
    </div>
    
)