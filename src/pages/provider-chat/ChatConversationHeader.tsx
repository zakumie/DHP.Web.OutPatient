
import { CCol, CFormInput, CRow } from "@coreui/react-pro";
import { ChatItem, providerChatService } from "services/ProviderChatService";
import AvatarChat from "./AvatarChat";
import EditableSpan from "./EditableSpan";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import { ProviderResponse } from "services/ProviderService";
import AddParticipantButton from "./AddParticipantButton";
import { useDebounce } from "hooks/useDebounce";
import { useEffect, useState, useRef } from "react";
import { ClickAwayListener } from "@mui/material";
import AvatarParticipant from "./AvatarParticipant";
import { ChatDropdown } from "views/messaging/providerchat/ChatDropdown";
import { messagingHelper } from "views/messaging/MessagingHelper";
import GroupsIcon from '@mui/icons-material/Groups';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import { Reference } from "services/ReferenceService";
import configData from '../../config.json'
import OverflowToolTip from "components/tooltip/OverflowTooltip";

export interface ChatConversationHeaderProps {
  chatItem?: ChatItem | null;
  providerResponse?: ProviderResponse[];
  isNewChat: boolean;
  setSelectedProvider: (selectedProvider: ProviderResponse[])=> void,
  refSuffix: Reference[]
}

function ChatConversationHeader({ chatItem, providerResponse, isNewChat, setSelectedProvider, refSuffix }: ChatConversationHeaderProps) {
  const userSelector = (state: RootState) => state.auth.user;
  const user = useSelector(userSelector);
  const [searchValue, setSearchPhrase] = useState("");
  const [recipients, setRecipients] = useState<ProviderResponse[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchPhraseValue = useDebounce(searchValue);
  const [chosenProviders, setChosenProviders] = useState<ProviderResponse[]>([]);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const onUpdateTitle = async (value: string) => {
    const data = { id: chatItem?.id, title: value };
    await providerChatService.updateChatTitle(data);
    await providerChatService.updateProviderChatByHub(data);
  };

  useEffect(() => {
    if (searchPhraseValue.length >= 2) {
      providerChatService.searchProvider(searchPhraseValue).then((data) => {
        setRecipients(data);
        setSelectedIndex(-1);
      });
    } else {
      setRecipients([]);
    }
  }, [searchPhraseValue]);

  useEffect(()=>{
    setSelectedProvider(chosenProviders);
  }, [chosenProviders])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (recipients.length === 0) return;

    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === "ArrowDown") {
      setSelectedIndex((prev) => {
        const nextIndex = Math.min(prev + 1, recipients.length - 1);
        if (nextIndex !== prev) {
          itemRefs.current[nextIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
        return nextIndex;
      });
    } else if (e.key === "ArrowUp") {
      setSelectedIndex((prev) => {
        const nextIndex = Math.max(prev - 1, 0);
        if (nextIndex !== prev) {
          itemRefs.current[nextIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
        return nextIndex;
      });
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSelectRecipient(recipients[selectedIndex]);
    }
  };


  const handleSelectRecipient = (provider: ProviderResponse) => {
    if (!chosenProviders.some((p) => p.userid === provider.userid)) {
      setChosenProviders((prev) => [...prev, provider]);
    }
  };

  return (
    <div style={{ backgroundColor: "#051923", borderRadius: 4, position: "relative" }}>
      {!isNewChat ? (
        <CRow>
          <CCol
            md={10}
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 10,
              marginBottom: 10,
              marginLeft: 10,
            }}
          >
            {chatItem?.isMute ? (
              <div className="chat-icon-containter">
                <div className="chat-icon-inner">
                  <NotificationsOffIcon style={{ width: 30, height: 30, opacity: 0.5 }} />
                </div>
              </div>
            ) : chatItem?.isGroup ? (
              <div className="chat-icon-containter">
                <div className="chat-icon-inner">
                  <GroupsIcon />
                </div>
              </div>
            ) : (
              <AvatarChat chatItem={chatItem} />
            )}
            {chatItem && chatItem?.isGroup ? (
              <EditableSpan
                initialValue={messagingHelper.getName(chatItem, user)}
                color="white"
                fontSize={14}
                onSave={onUpdateTitle}
                key={JSON.stringify(chatItem)}
              />
            ) : (
              <span className="bold" style={{ color: "white", fontSize: 14, marginLeft: 10 }}>
                {messagingHelper.getName(chatItem, user)}
              </span>
            )}
          </CCol>
          <CCol></CCol>
          <CCol
            md={1}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              marginTop: 10,
              marginBottom: 10,
              marginRight: 10,
            }}
          >
            <AddParticipantButton chatItem={chatItem} providerResponse={providerResponse} refSuffix={refSuffix} />
            <ChatDropdown chatItem={chatItem}/>
          </CCol>
        </CRow>
      ) : (
        <CRow>
          <div className="d-flex align-items-center" style={{ height: 'auto', maxHeight: '6vh' , margin: 10, flexWrap:'wrap', gap: '3px', overflow: 'scroll' }}>
            <span className="me-1" style={{ color: "white" }}>To:</span>
            {chosenProviders.map((p) => (
              <div
                key={p.userid + p.orgid}
                style={{
                  backgroundColor: "#093a5a",
                  color: "white",
                  borderRadius: 20,
                  padding: "3px 10px",
                  display: "flex",
                  alignItems: "center",
                  marginRight: 5,
                }}
              >
                <AvatarParticipant contact={p} width={16} height={16} color ={'black'} backgroundColor={'#d5d8de'} fontSize ={10} className="text-truncate"/>
                <span style={{marginLeft: 5}}>{p.firstname} {p.lastname}{messagingHelper.getProviderSuffix(refSuffix, p.suffix)}</span>
                <span
                  style={{ marginLeft: 5, cursor: "pointer" }}
                  onClick={() => setChosenProviders(chosenProviders.filter((x) => x.userid !== p.userid))}
                >
                  ✕
                </span>
              </div>
            ))}

            <CFormInput
              type="text"
              value={searchValue}
              onChange={(e) => setSearchPhrase(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a name..."
              autoFocus
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: "white",
                minWidth: "150px",
                marginLeft: 5,
                marginRight: 20,
              }}
            />
          </div>
          {recipients.length > 0 && (
            <ClickAwayListener onClickAway={()=> {setSearchPhrase(""); setRecipients([])}}>
              <div
              ref={suggestionRef}
              style={{
                position: "absolute",
                top: 65,
                left: 0,
                backgroundColor: "white",
                borderRadius: 10,
                boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
                zIndex: 1000,
                padding: "8px 0",
                maxHeight: "250px",
                overflowY: "auto",
              }}
            >
              {recipients.map((r, index) => (
                <div
                  key={r.userid + r.orgid}
                  ref={(el) => (itemRefs.current[index] = el)}
                  onClick={() => handleSelectRecipient(r)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "8px 12px",
                    backgroundColor: index === selectedIndex ? "#e6f3ff" : "transparent",
                    cursor: "pointer",
                  }}
                >
                  <AvatarParticipant contact={r} width={32} height={32} color ={'black'} backgroundColor={'#d5d8de'} fontSize ={14} className="text-truncate"/>
                  <div style={{marginLeft: 5}}>
                    <div style={{ fontWeight: 500 }}>{r.firstname} {r.lastname}{messagingHelper.getProviderSuffix(refSuffix, r.suffix)}</div>
                    <OverflowToolTip title={
                                            <div style={{maxHeight: 500, overflowY: "auto",}}>
                                              {r.orgname
                                                ?.split(",")
                                                .map((s, i) => (
                                                  <div style={{marginBottom: 2}} key={i}>{s.trim()}</div>
                                                ))}
                                            </div>
                                          }>
                      <div style={{
                                    fontSize: 12,
                                    color: "#777",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    width: "900px",
                                    display: "block"
                                  }}>
                        {r.orgname}
                      </div>
                    </OverflowToolTip>                    
                  </div>
                </div>
              ))}
            </div>
            </ClickAwayListener>
            
          )}

        </CRow>
      )}
    </div>
  );
}

export default ChatConversationHeader;
