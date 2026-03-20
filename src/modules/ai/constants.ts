import { CSSProperties } from "react";

export const AARI_SAMPLE_PROMPTS = [
    {
        id: "1",
        value: "Show me the 24 hour nursing summary for this patient."
    },
    {
        id: "2",
        value: "Why was this patient admitted?",
    },
    {
        id: "3",
        value: "Summarize the latest clinical alerts for this patient",
    },
    {
        id: "4",
        value: "Summarize the last 4 encounters of this patient"
    }
]

export const AARI_INPUT_MAX_LENGTH = 1024;

const TOP_LEFT_POSITION: CSSProperties = {
    top: "96px",
    left: "200px"
}

const TOP_RIGHT_POSITION: CSSProperties = {
    top: "96px",
    right: "12px"
}

const BOTTOM_LEFT_POSITION: CSSProperties = {
    bottom: "12px",
    left: "200px"
}

const BOTTOM_RIGHT_POSITION: CSSProperties = {
    bottom: "96px",
    right: "12px"
}

export const AARI_CHATBOT_WINDOW_POSITION_MAP: Record<number, CSSProperties> = {
    1: TOP_LEFT_POSITION,
    2: TOP_RIGHT_POSITION,
    3: BOTTOM_LEFT_POSITION,
    4: BOTTOM_RIGHT_POSITION
}