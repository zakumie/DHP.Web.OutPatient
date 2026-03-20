import { Avatar } from "@mui/material";
import { providerChatService } from "services/ProviderChatService";
import endpoints from "../../services/endpoints.json";
import appsettings from "appsettings";
import { ReactNode, useMemo } from "react";
import { messagingHelper } from "views/messaging/MessagingHelper";

export interface AvatarParticipantProps {
    contact: any;
    width: number;
    height: number;
    color: string;
    backgroundColor: string;
    fontSize: number;
    className: string;
    children?: ReactNode;
}

function AvatarParticipant({
    contact,
    width,
    height,
    color,
    backgroundColor,
    fontSize,
    className
}: AvatarParticipantProps) {
    const content = useMemo(() => messagingHelper.getAvatarContent(contact) ?? {}, [contact]);
    const avatarProps = useMemo(
        () => ({
            sx: { width, height, color, backgroundColor, fontSize },
            className
        }),
        [width, height, color, backgroundColor, fontSize, className]
    );
    return (
        <Avatar
            src={content.imageUrl ? `${appsettings.API_URL}/${endpoints.PHOTO_DIRECT_MESSAGE}?imageUrl=${content.imageUrl}` : undefined}
            {...avatarProps}
        >
            {content.name}
        </Avatar>
    );
}

export default AvatarParticipant;