import { FeedbackState } from "constants/aiConstants";
import styles from "./FeedbackCommentInput.module.scss"

interface FeedbackCommentInputProps {
    id: string;
    feedbackState: Record<string, FeedbackState>;
    onFeedbackAction: (id: string, property: keyof FeedbackState, value: FeedbackState[keyof FeedbackState], chatExchangeId?: string, entityId?: string | null, additionalInfo?: string | null, callback?: () => Promise<void>) => Promise<void>;
    chatExchangeId: string;
    onCommentSubmit: () => Promise<void>
}

export const FeedbackCommentInput = ({id, feedbackState, onFeedbackAction, chatExchangeId, onCommentSubmit}: FeedbackCommentInputProps) => (

    <div className={styles.inputContainer}>
        <input 
            value={feedbackState[id].comment} 
            onChange={(e) => onFeedbackAction(id, "comment", e.target.value)}
            className={styles.input}
            maxLength={1024}
            id={chatExchangeId}
        />
        <span className={styles.inputSubmitButton} onClick={onCommentSubmit}>Submit</span>
    </div>

)