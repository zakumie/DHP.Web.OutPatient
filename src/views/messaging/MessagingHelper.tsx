import { IdentityError } from "helpers/ErrorsHelper";
import { ChatItem } from "services/ProviderChatService";
import configData from '../../config.json';
import moment from "moment";
import { t } from "i18next";
import { CCol, CRow } from "@coreui/react-pro";
import AvatarParticipant from "pages/provider-chat/AvatarParticipant";
import { Reference } from "services/ReferenceService";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
export default class MessagingHelper {
    maxSizeInMB = configData.MAX_SIZE_DIRECT_MESSAGING_ATTACHMENT;
    maxSizeInBytes = this.maxSizeInMB * 1024 * 1024;
    getName = (item?: ChatItem | null, currentUser?: any): string => {

        const recipientIds = item?.recipientIds.filter(p => p !== currentUser.userid) ?? [];
        if (item?.isGroup) {
            if (item?.title) {
                return item?.title;
            }
            const contacts = item?.contacts || [];

            if (recipientIds.length === 0) {
                const contact = contacts?.find(x => x.id === currentUser.userid)
                if (contact?.firstName) {
                    return `${contact.firstName} ${contact.lastName}`;
                }
                return contact?.emailAddress?.split('@')[0] || '';
            }

            const maxNamesToShow = 2;

            if (contacts.length === 0) {
                return item?.title ?? '';
            }

            const participantNames = contacts
                .filter(contact => contact.id !== currentUser.userid && contact.isDelete !== true)
                .map(contact => {
                    if (contact?.firstName) {
                        return `${contact.firstName} ${contact.lastName}`;
                    }
                    return contact?.emailAddress?.split('@')[0] || '';
                })
                .filter(name => name);

            if (participantNames.length <= maxNamesToShow) {
                return participantNames.join(', ');
            }

            const displayNames = participantNames.slice(0, maxNamesToShow);
            const remainingCount = ((participantNames.length + 1) - maxNamesToShow);

            return `${displayNames.join(', ')}, + ${remainingCount}`;
        }
        if (!item) {
            return '';
        }
        let emailName = undefined;
        let userId = '';
        if (item.createdBy === currentUser.userid) {
            userId = recipientIds[0];
        } else {
            userId = item.createdBy;
        }
        const contact = item.contacts?.find(p => p.id === userId);
        if (contact?.firstName) {
            emailName = `${contact?.firstName} ${contact?.lastName}`;
        } else {
            emailName = contact?.emailAddress;
        }
        let name = emailName?.split('@')[0];
        return name ?? "";
    }
    getContact = (currentUser: any, item: ChatItem | null | undefined, userId?: string) => {
        if (!item) {
            return null;
        }
        if (userId) {
            return item.contacts?.filter(p => p.id === userId);
        }
        if (item.isGroup) {
            return item.contacts;
        } else {
            return item.contacts?.filter(p => p.id !== currentUser?.userid);
        }

    }
    getAssignFunction = (id: string, items: any[]): boolean => {
        if (items.some(p => p.item.id === id)) {
            return true;
        }

        for (const item of items) {
            if (item.children && item.children.length > 0) {
                const result = this.getAssignFunction(id, item.children);
                if (result) {
                    return true;
                }
            }
        }
        return false;
    };

    getAvatarContent = (contact: any) => {
        const imageUrl = contact?.imageUrl;
        const name = ((contact?.firstName || contact?.firstname) + ' ' + (contact?.lastName || contact?.lastname))
            ?.split(' ')
            .map((word: string) => word[0]?.toUpperCase())
            .join('');
        return { imageUrl, name }
    }
    getNameSender = (userId: string | null | undefined, chatItem: ChatItem | null | undefined): string => {
        if (!userId) {
            return '';
        }
        let name = '';
        const contact = chatItem?.contacts?.find(p => p.id === userId);
        if (contact?.firstName) {
            name = `${contact?.firstName} ${contact?.lastName}`;
        } else {
            name = contact?.emailAddress;
        }
        return name ?? "";
    }
    getTimeDisplay = (createdDate: string, timeFormat: string, dateFormat: string, isShowTime: boolean, updateTime?: number) => {
        const now = updateTime ? moment(updateTime).local() : moment().local();
        const created = moment.utc(createdDate).local();
        const diff = now.diff(created, "minutes");
        if (diff < 2) return "Just now";
        if (now.isSame(created, "day")) {
            return created.format(timeFormat);
        }
        if (isShowTime) {
            return created.format("MM/DD/YY" + " " + timeFormat);
        }
        return created.format("MM/DD/YY");
    };
    isValidFile = (file: File) => {
        const allowedExtensions = [
            "image/png",
            "image/jpeg",
            "image/bmp",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "text/csv",
            "application/pdf",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/xml",
            "text/xml"
        ];
        const fileExtension = file?.name?.split('.')?.pop()?.toLowerCase();
        const mimeType = file.type;
        const isValidFile = allowedExtensions.includes(mimeType) ||
            [".png", ".jpg", ".jpeg", ".bmp", ".xls", ".xlsx", ".csv", ".pdf", ".ppt", ".pptx", ".doc", ".docx", ".xml"]
                .includes(`.${fileExtension}`);
        return isValidFile;
    }
    isAttachmentSizeValid = (attachments: File[]) => {
        let isNotExceed = true;
        const errors: IdentityError[] = [];
        attachments.forEach(file => {
            if (file && file.size > this.maxSizeInBytes) {
                isNotExceed = false;
                const opt = {
                    name: file.name,
                    maxSizeInMB: this.maxSizeInMB.toString()
                }
                errors.push({ description: t('directMessaging.notifications.filesizeinvalid', opt) });
            }
        });
        return { isNotExceed, errors };
    }
    getProviderName = (user: any) => { return user?.name || ((user?.firstName ?? user?.firstname) + ' ' + (user?.lastName ?? user?.lastname)) };


    renderText = (message: string | null | undefined, contacts: any[] | undefined, user: any) => {
        if (!message || contacts?.length === 0) return null;

        const mentionRegex = /@_AARISTA_MENTION_@?\[([^\]]+)\]/g;

        const parts: React.ReactNode[] = [];
        let lastIndex = 0;
        let match: RegExpExecArray | null;
        let keyIndex = 0;

        while ((match = mentionRegex.exec(message)) !== null) {
            const before = message.substring(lastIndex, match.index);
            if (before) {
                parts.push(<span key={`text-${keyIndex++}`}>{before}</span>);
            }

            const id = match[1];
            const contact = contacts?.find(u => (u.id ?? u.userid) === id);

            if (contact) {
                parts.push(
                    <OverflowToolTip
                        key={`mention-${keyIndex++}`}
                        title={
                            <>
                                <CRow>
                                    <CCol md={1}>
                                        <AvatarParticipant contact={contact} width={20} height={20} color={'black'} backgroundColor={'#d5d8de'} fontSize={10} className='text-truncate' />
                                    </CCol>
                                    <CCol>
                                        <div style={{ display: "flex", flexDirection: "column", marginLeft: 5 }}>
                                            <span style={{ fontWeight: (contact.id ?? contact.userid) === "ALL" ? 700 : 500 }}>
                                                {messagingHelper.getProviderName(contact)}
                                            </span>
                                        </div>
                                    </CCol>
                                </CRow>
                            </>
                        }
                    >
                        <span
                            style={{
                                fontWeight: "bold",
                                color: user.userid === (contact.id ?? contact.userid) ? 'red' : '#7479DF'
                            }}
                        >
                            {messagingHelper.getProviderName(contact)}
                        </span>
                    </OverflowToolTip>
                );
            } else if (id.toUpperCase() === "ALL") {
                parts.push(
                    <span key={`all-${keyIndex++}`} style={{ fontWeight: "bold", color: "red" }}>
                        All
                    </span>
                );
            } else {
                parts.push(<span key={`raw-${keyIndex++}`}>{match[0]}</span>);
            }

            lastIndex = match.index + match[0].length;
        }

        if (lastIndex < message.length) {
            parts.push(<span key={`tail-${keyIndex++}`}>{message.substring(lastIndex)}</span>);
        }

        return parts;
    }

    getProviderSuffix = (ref: Reference[], suffix: any) => {
        return suffix ? `, ${ref.find(x => x.id === +(suffix as string))?.value}` : ''
    }
    getProvider = (id?: string, contacts?: any[], userid?: string) => {
        if (!id) return '';
        // if (userid === id) return 'You: ';
        const contact = contacts?.find(p => p.id && p.id === id);
        return messagingHelper.getProviderName(contact) + ": ";
    }

}

export const messagingHelper = new MessagingHelper();