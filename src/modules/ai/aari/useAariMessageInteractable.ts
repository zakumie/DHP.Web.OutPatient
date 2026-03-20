import { useCallback } from "react"

export const useAariMessageInteractable = () => {

    const onMouseOverAariMessage = useCallback((chainIndex: number) => {
        const messageCopyIcon = document.getElementById(`chain-${chainIndex}-message-copy-icon`)
        const feedback = document.getElementById(`chain-${chainIndex}-feedback`)
        const timestamp = document.getElementById(`chain-${chainIndex}-timestamp`)
        if (messageCopyIcon) {
            messageCopyIcon.style.display = "inline-block"
        }
        if (feedback) {
            feedback.style.display = "flex"
        }
        if (timestamp) {
            timestamp.style.marginLeft = ""
        }
    }, [])

    const onMouseOverUserMessage = useCallback((chainIndex: number) => {
        const editIcon = document.getElementById(`chain-${chainIndex}-edit-icon`)
        if (editIcon) {
            editIcon.style.display = "block"
        }
    }, [])

    const onMouseOutAariMessage = useCallback((chainIndex: number) => {
        const messageCopyIcon = document.getElementById(`chain-${chainIndex}-message-copy-icon`)
        const feedback = document.getElementById(`chain-${chainIndex}-feedback`)
        const timestamp = document.getElementById(`chain-${chainIndex}-timestamp`)
        if (messageCopyIcon) {
            messageCopyIcon.style.display = "none"
        }
        if (feedback) {
            feedback.style.display = "none"
        }
        if (timestamp) {
            timestamp.style.marginLeft = "auto"
        }
    }, [])

    const onMouseOutUserMessage = useCallback((chainIndex: number) => {
        const editIcon = document.getElementById(`chain-${chainIndex}-edit-icon`)
        if (editIcon) {
            editIcon.style.display = "none"
        }
    }, [])

    return {
        onMouseOverAariMessage, onMouseOverUserMessage, onMouseOutAariMessage, onMouseOutUserMessage
    }

}