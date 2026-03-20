export enum FeedbackCommentStatus {
    UNSELECTED,
    SELECTED,
    SUBMITTED
}

export enum FeedbackVoteStatus {
    UNSELECTED,
    UPVOTE,
    DOWNVOTE
}

export type FeedbackState = {
    commentStatus: FeedbackCommentStatus;
    voteStatus: FeedbackVoteStatus;
    comment: string;
}

export type FeedbackHoverState = {
    upvoteHover: boolean;
    downvoteHover: boolean;
    commentHover: boolean;
}