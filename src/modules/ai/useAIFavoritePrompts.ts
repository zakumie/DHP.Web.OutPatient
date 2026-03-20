import { useService } from "contexts/ServicesContext";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import { useCallback, useEffect, useState } from "react";
import ChatboxService, { ChatFavoritePrompt } from "services/ChatbotService";

export const useAIFavoritePrompts = () => {

    const [favoritePrompts, setFavoritePrompts] = useState<ChatFavoritePrompt[]>([])
    const [favoritedPromptIds, setFavoritedPromptIds] = useState<Set<string>>(new Set())
    const [favoritedPromptValues, setFavoritedPromptValues] = useState<Set<string>>(new Set())
    const [hasAariPermission, hasAariStreamingPermission] = useCheckUserPermissions(["AARI", "AARI_STREAMING"])

    const chatbotService = useService(ChatboxService)

    const fetchFavoritePrompts = useCallback(async () => {
        const favoritePrompts = await chatbotService.GetAariChatFavoritePrompts();
        if (favoritePrompts) {
            setFavoritePrompts(favoritePrompts);
            setFavoritedPromptIds(new Set(favoritePrompts.map(p => p.id)))
            setFavoritedPromptValues(new Set(favoritePrompts.map(p => p.value)))
        }
    }, [chatbotService])

    useEffect(() => {
        if (hasAariPermission || hasAariStreamingPermission) {
            fetchFavoritePrompts()
        }
    }, [hasAariPermission, hasAariStreamingPermission, fetchFavoritePrompts])

    return { favoritePrompts, favoritedPromptIds, favoritedPromptValues, fetchFavoritePrompts }

}