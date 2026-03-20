import { Badge, Box, ClickAwayListener, SxProps } from "@mui/material";
import addPaticipant from '../../assets/images/provider-chat/add-user-group.png'
import { useEffect, useState } from "react";
import { CButton, CButtonGroup, CCol, CListGroup, CListGroupItem, CMultiSelect, CRow, CTooltip } from "@coreui/react-pro";
import { ChatItem, getBadgeContributor, providerChatService } from "../../services/ProviderChatService";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import leaveGroupIcon from "../../assets/images/provider-chat/leave-group.png"
import { t } from "i18next";
import { sortSelectOption } from "helpers/GlobalHelper";
import { ProviderResponse } from "services/ProviderService";
import AvatarParticipant from "./AvatarParticipant";
import { messagingHelper } from "views/messaging/MessagingHelper";
import { ProviderChatType } from "constants/enums";
import { Reference } from "services/ReferenceService";

export interface AddParticipantButtonProps {
    chatItem?: ChatItem | null,
    providerResponse?: ProviderResponse[],
    className?: string
    type?: ProviderChatType,
    refSuffix: Reference[]
}
const styles: SxProps = {
    position: 'absolute',
    top: 40,
    right: 0,
    left: -250,
    width: 270,
    border: '2px solid #f8f9f9',
    p: 1,
    bgcolor: 'background.paper',
    boxShadow: "2px 5px 5px #808080"
};
function AddParticipantButton({ chatItem, providerResponse, className, type, refSuffix }: AddParticipantButtonProps) {
    const [isOpenListParticipant, setOpenListParticipant] = useState<boolean>(false);
    const [isShowAddPeople, setShowAddPeople] = useState<boolean>(false);
    const [selectedProvider, setSelectedProvider] = useState<string[]>([]);
    const [contacts, setContact] = useState<any[]>();
    const [providerOptions, setProviderOptions] = useState<Option[]>([]);
    const handleClickAway = () => {
        setOpenListParticipant(false);
        setShowAddPeople(false);
    };
    const handleClick = () => {
        setOpenListParticipant((prev) => !prev);
    };
    const handleClickShowAddPeople = () => {
        setShowAddPeople((prev) => !prev);
    };
    const handleLeaveGroupClick = async () => {
        const data = {
            id: chatItem?.id
        }
        await providerChatService.leaveGroupChat(data);
        await providerChatService.updateProviderChatByHub(data);
    }
    const currentUser: any = useSelector((state: RootState) => state.auth.user);
    useEffect(() => {
        setContact(messagingHelper.getContact(null, chatItem) ?? []);
        const providerOptions = providerResponse?.filter(p => p.userid !== currentUser.userid && !chatItem?.recipientIds.find(t => t === p.userid)).map((provider) => ({
            value: provider.userid,
            label: `${provider.firstname} ${provider.lastname}${messagingHelper.getProviderSuffix(refSuffix, provider.suffix)}`,
        })).sort(sortSelectOption(`${currentUser.lastname}, ${currentUser.firstname}`));
        const options: Option[] = [];
        providerOptions?.forEach((provider) => {
            options.push({ value: provider.value, text: provider.label });
        })
        setProviderOptions(options);
    }, [chatItem, chatItem?.contacts, refSuffix, providerResponse])
    const onRecipientValueChange = (options: Option[]) => {
        const values = options.map(item => item.value as string);
        setSelectedProvider(values);
    }
    const handleAddPeopleClick = async () => {
        const data = {
            id: chatItem?.id,
            recipientIds: selectedProvider
        }
        await providerChatService.addPeopleToChat(data);
        await providerChatService.updateProviderChatByHub(data);
        setSelectedProvider([]);
        setShowAddPeople(false);
    }
    const handleCancelClick = async () => {
        setSelectedProvider([]);
        setShowAddPeople(false);
    }
    const handleToRemove = async (recipientId: string) => {
        const data = {
            id: chatItem?.id,
            recipientId: recipientId
        }
        await providerChatService.removePeopleToChat(data);
        await providerChatService.updateProviderChatByHub(data);
        if (chatItem?.contacts) {
            chatItem.contacts = chatItem?.contacts?.filter(p => p.id !== recipientId);
        }
    }
    if (!chatItem?.isGroup) { return <></>; }
    return (
        <ClickAwayListener
            mouseEvent="onMouseDown"
            touchEvent="onTouchStart"
            onClickAway={handleClickAway}
        >
            <Box className={className ?? ""} sx={{ position: 'relative' }} style={{ marginTop: '5px', marginLeft: "auto", marginRight: 20, zIndex: 1 }} key={JSON.stringify(chatItem.recipientIds)}>
                <Badge badgeContent={chatItem.contacts.filter(p => p.isDelete !== true).length} style={{ marginTop: "5px", marginRight: "10px", color: "white" }}>
                    <img src={addPaticipant} style={{ cursor: 'pointer', maxWidth: 30 }} onClick={handleClick}></img>
                </Badge>
                {isOpenListParticipant ? (
                    <Box sx={styles} className="border-end border-bottom border-2">
                        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                            <CListGroup>
                                {contacts?.filter(p => p.isDelete !== true).map((contact, index) => (
                                    <CListGroupItem
                                        key={contact.id + index}
                                        className={`provider-chat-item`}
                                        style={{ marginLeft: 2, border: 'none' }}
                                    >
                                        <CRow className="contact-row">
                                            <CCol md={2} style={{ display: 'flex', alignItems: 'center', paddingLeft: '0px' }}>
                                                <div key={index} style={{ display: 'flex', alignItems: 'center', marginRight: 10 }}>
                                                    <AvatarParticipant contact={contact} width={35} height={35} color={'black'} backgroundColor={'#d5d8de'} fontSize={14} className="text-truncate" />
                                                    <span style={{ fontSize: 18, marginLeft: 10, color: 'white' }}>{contact?.name}</span>
                                                </div>
                                            </CCol>
                                            <CCol md={8} style={{ display: 'flex', alignItems: 'center', marginRight: 15, fontSize: 14, fontWeight: 'bold' }}>
                                                {`${contact?.firstName} ${contact?.lastName}`} {chatItem.type === ProviderChatType.TOPIC && contact.isOwner && getBadgeContributor(contact.isContributor, contact.isOwner)}
                                            </CCol>
                                            <CCol md={2} style={{ display: 'flex', alignItems: 'center', marginRight: 10, fontSize: 14, fontWeight: 'bold' }}>
                                                {chatItem.type === ProviderChatType.CHAT && contact.id !== currentUser.userid && (
                                                    <CTooltip content="Remove">
                                                        <button
                                                            className="close-quote"
                                                            style={{ marginTop: 10 }}
                                                            onClick={() => handleToRemove(contact.id)}
                                                        >
                                                            ✕
                                                        </button>
                                                    </CTooltip>
                                                )}

                                                {chatItem.type === ProviderChatType.TOPIC &&
                                                    contact.id !== currentUser.userid &&
                                                    !contact.isOwner && (
                                                        <CTooltip content="Remove">
                                                            <button
                                                                className="close-quote"
                                                                style={{ marginTop: 10 }}
                                                                onClick={() => handleToRemove(contact.id)}
                                                            >
                                                                ✕
                                                            </button>
                                                        </CTooltip>
                                                    )}
                                            </CCol>
                                        </CRow>
                                    </CListGroupItem>
                                ))}
                            </CListGroup>
                        </div>

                        <hr />
                        <CRow>
                            <CCol sm={12} style={{ display: "flex", alignItems: "center", textAlign: "center", justifyContent: "left", }}>
                                <div style={{ cursor: 'pointer', marginLeft: 4 }} onClick={handleClickShowAddPeople}>
                                    <img src={addPaticipant}
                                        style={{
                                            maxWidth: 30,
                                            filter: 'invert(0%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(0%) contrast(0%)'
                                        }}></img>
                                    <span style={{ marginLeft: 10, fontSize: 14, fontWeight: 'bold' }}>{type && type === ProviderChatType.TOPIC ? t('directMessaging.buttons.addContributor') : t('directMessaging.buttons.addPeople')}</span>
                                </div>
                            </CCol>
                        </CRow>
                        {isShowAddPeople &&
                            <div style={{ marginTop: 10 }}>
                                <CRow style={{ marginBottom: 10 }}>
                                    <CCol sm={12} >
                                        <CMultiSelect
                                            style={{ marginTop: 5, marginLeft: 4, marginRight: 4, marginBottom: 5 }}
                                            key={JSON.stringify(providerOptions)}
                                            onChange={onRecipientValueChange}
                                            options={providerOptions ?? []}
                                            placeholder={'Select Provider'}
                                            optionsMaxHeight={300}
                                            id={"provider-select"}>
                                        </CMultiSelect>
                                    </CCol>
                                </CRow>
                                <CRow>
                                    <CCol sm={12} style={{ display: "flex", alignItems: "center", textAlign: "center", justifyContent: "right", }}>
                                        <CButtonGroup style={{ marginTop: 5, marginBottom: 5 }}>
                                            <CButton className="provider-send-button-cancel" onClick={handleCancelClick}>{t('global.buttons.text.close')}</CButton>
                                            <CButton className="provider-send-button-send" style={{ marginLeft: 5 }} onClick={handleAddPeopleClick}>{t('global.buttons.text.add')}</CButton>
                                        </CButtonGroup>
                                    </CCol>
                                </CRow>
                            </div>
                        }
                        {chatItem.createdBy !== currentUser.userid &&
                            <>
                                <hr />
                                <CRow>
                                    <CCol sm={12} style={{ display: "flex", alignItems: "center", textAlign: "center", justifyContent: "left", marginBottom: 5 }}>
                                        <div style={{ cursor: 'pointer', marginLeft: 4 }} onClick={handleLeaveGroupClick}>
                                            <img src={leaveGroupIcon}
                                                style={{ maxWidth: 25, filter: 'invert(0%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(0%) contrast(0%)' }}></img>
                                            <span style={{ marginLeft: 15, fontSize: 14, fontWeight: 'bold' }}>{t('global.buttons.text.leave')}</span>
                                        </div>
                                    </CCol>
                                </CRow>
                            </>
                        }
                    </Box>
                ) : null}
            </Box>
        </ClickAwayListener>
    )
}
export default AddParticipantButton