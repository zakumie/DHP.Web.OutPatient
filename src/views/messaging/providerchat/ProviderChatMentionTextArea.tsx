import { CCol, CFormTextarea, CRow } from "@coreui/react-pro";
import AvatarParticipant from "pages/provider-chat/AvatarParticipant";
import React, {
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
  useEffect,
} from "react";
import { useSelector } from "react-redux";
import { userSelector } from "selectors/rootSelectors";
import { AARISTA_MESSAGING_MENTION } from "services/ProviderChatService";
import GroupsIcon from '@mui/icons-material/Groups';
import { messagingHelper } from "../MessagingHelper";
import { Reference } from "services/ReferenceService";


interface ProviderChatMentionTextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  users: any[];
  onMentionSelect?: (mentions: any[]) => void;
  onRawValueChange?: (rawValue: string) => void;
  value: string,
  parent: any,
  isShowAllMention?: boolean,
  refSuffix: Reference[]
}

const ProviderChatMentionTextArea = forwardRef<
  HTMLTextAreaElement,
  ProviderChatMentionTextAreaProps
>(({ users, value, onMentionSelect, onRawValueChange, parent, isShowAllMention, refSuffix, ...props }, ref) => {
  const innerRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);
  const user = useSelector(userSelector);
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentionList, setShowMentionList] = useState(false);
  const [cursorPos, setCursorPos] = useState({ bottom: 0, left: 0 });
  const [mentions, setMentions] = useState<any[]>([]);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [highlightedText, setHighlightedText] = useState("");
  const availableUsers = users.filter(u => (u.id ?? u.userId) !== user.userid);
  const filteredUsers = [
    ...(availableUsers.length > 0 && isShowAllMention
      ? [{ id: "ALL", name: "All", firstName: "All", lastName: "" }]
      : []),
    ...availableUsers.filter(u =>
      `${messagingHelper.getProviderName(u)}`
        .toLowerCase()
        .includes(mentionQuery.toLowerCase())
    ),
  ];

  const highlightMentions = (text: string) => {
    if (!text) return "";

    let highlighted = text;
    mentions.forEach((m) => {
      const name = messagingHelper.getProviderName(m).trim();
      if (!name) return;

      const regex = new RegExp(`(@${escapeRegExp(name)})`, "g");
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });

    return highlighted;
  };

  useEffect(() => {
    setHighlightedText(highlightMentions(value));

    if (backdropRef.current && innerRef.current) {
      backdropRef.current.scrollTop = innerRef.current.scrollTop;
      backdropRef.current.scrollLeft = innerRef.current.scrollLeft;
    }
  }, [value, mentions]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (backdropRef.current) {
      backdropRef.current.scrollTop = e.currentTarget.scrollTop;
      backdropRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    props.onChange?.(e);

    const value = e.target.value;
    const selectionStart = e.target.selectionStart || 0;
    const textUntilCursor = value.substring(0, selectionStart);
    const match = /(^|\s)@([a-zA-Z0-9_.-]*)$/.exec(textUntilCursor);

    if (match) {
      setMentionQuery(match[2]);
      setShowMentionList(true);
      setCursorPos(getCaretCoordinates(e.target));
      setHighlightIndex(0);
    } else {
      setShowMentionList(false);
      setMentionQuery("");
    }
  };

  const handleSelectMention = (user: any) => {
    const textarea = innerRef.current;
    if (!textarea) return;

    const value = textarea.value;
    const selectionStart = textarea.selectionStart || 0;
    const before = value.substring(0, selectionStart);
    const after = value.substring(selectionStart);

    const newBefore = before.replace(/@[\w]*$/, `@${messagingHelper.getProviderName(user)} `);
    const newValue = newBefore + after;

    textarea.value = newValue;
    const syntheticEvent = {
      ...new Event("input", { bubbles: true }),
      target: textarea,
    } as unknown as React.ChangeEvent<HTMLTextAreaElement>;

    props.onChange?.(syntheticEvent);

    setShowMentionList(false);
    setMentionQuery("");

    setMentions((prev) => {
      const newMentions = prev.some((m) => m.id && m.id === user.id || m.userid && m.userid === user.userid)
        ? prev
        : [...prev, user];
      onMentionSelect?.(newMentions);
      return newMentions;
    });

    requestAnimationFrame(() => {
      const newPos = newBefore.length;
      textarea.setSelectionRange(newPos, newPos);
      textarea.focus();
    });
  };
  const escapeRegExp = (s: string) => {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  };

  useEffect(() => {
    if (!onRawValueChange || !innerRef.current?.value) return;

    let text = innerRef.current?.value;
    const mentionQueue = [...mentions];

    mentionQueue.forEach((m) => {
      const name = ((messagingHelper.getProviderName(m)) || "").trim();
      if (!name) return;
      const nameEsc = escapeRegExp(name);
      const re = new RegExp(`@${nameEsc}\\b`);
      text = text.replace(re, `${AARISTA_MESSAGING_MENTION}[${m.id || m.userid}]`);
    });
    onRawValueChange(text)
  }, [mentions, innerRef.current?.value])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionList && filteredUsers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightIndex((prev) =>
          prev < filteredUsers.length - 1 ? prev + 1 : 0
        );
        return;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightIndex((prev) =>
          prev > 0 ? prev - 1 : filteredUsers.length - 1
        );
        return;
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        handleSelectMention(filteredUsers[highlightIndex]);
        return;
      } else if (e.key === "Escape") {
        e.preventDefault();
        setShowMentionList(false);
        return;
      }
    }

    props.onKeyDown?.(e);
  };

  useEffect(() => {
    setShowMentionList(false);
  }, [parent?.id])

  const getCaretCoordinates = (el: HTMLTextAreaElement) => {
    const div = document.createElement("div");
    const style = window.getComputedStyle(el);

    for (let i = 0; i < style.length; i++) {
      const prop = style[i];
      if (prop) {
        div.style.setProperty(prop, style.getPropertyValue(prop));
      }
    }

    div.style.position = "absolute";
    div.style.visibility = "hidden";
    div.style.whiteSpace = "pre-wrap";
    div.style.wordWrap = "break-word";
    div.style.width = `${el.offsetWidth}px`;

    div.innerHTML = el.value
      .substring(0, el.selectionStart || 0)
      .replace(/\n/g, "<br>");
    const span = document.createElement("span");
    span.textContent = "\u200b";
    div.appendChild(span);
    document.body.appendChild(div);

    const rect = span.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    document.body.removeChild(div);

    return {
      bottom: elRect.height + 12,
      left: rect.left
    };
  };

  return (
    <div className="mention-input-wrapper" style={{ position: "relative" }}>
      <div
        ref={backdropRef}
        className="mention-backdrop"
        dangerouslySetInnerHTML={{ __html: highlightedText }}
      />
      <CFormTextarea
        {...props}
        ref={innerRef}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        value={value}
        className={`mention-textarea ${props.className || ""}`}
        style={{
          ...props.style,
          position: "relative",
          backgroundColor: "transparent",
          zIndex: 1,
        }}
      />

      {showMentionList && (
        <div
          style={{
            position: "absolute",
            bottom: cursorPos.bottom,
            left: cursorPos.left,
            backgroundColor: "#1f1f1f",
            border: "1px solid #333",
            borderRadius: 8,
            zIndex: 2000,
            maxHeight: "40vh",
            overflowY: "auto",
            width: 300,
            boxShadow: "0 4px 10px rgba(0,0,0,0.4)",
            color: "white",
            fontSize: 14,
          }}
        >
          <div
            style={{
              padding: "6px 10px",
              color: "#bbb",
              borderBottom: "1px solid #333",
            }}
          >
            Suggestions
          </div>

          {filteredUsers.map((u, index) => (
            <div
              key={u.id ?? u.userId}
              onClick={() => handleSelectMention(u)}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 12px",
                cursor: "pointer",                
                backgroundColor:
                  index === highlightIndex
                    ? "#2a2a2a"
                    : "transparent",
              }}
            >
              <CRow>
                <CCol md={1}>
                  {(u.id ?? u.userId) !== "ALL" ? <AvatarParticipant contact={u} width={20} height={20} color={'black'} backgroundColor={'#d5d8de'} fontSize={10} className='text-truncate' />
                    : <GroupsIcon style={{ color: "white", fontSize: 20 }} />
                  }
                </CCol>
                <CCol>
                  <div style={{ display: "flex", flexDirection: "column", marginLeft: 5 }}>
                    <span style={{ fontWeight: (u.id ?? u.userId) === "ALL" ? 700 : 500, }}>{messagingHelper.getProviderName(u)}{messagingHelper.getProviderSuffix(refSuffix, u.suffix)}</span>
                  </div>
                </CCol>
              </CRow>

            </div>
          ))}

          {filteredUsers.length === 0 && (
            <div style={{ padding: "8px 12px", color: "#aaa" }}>
              No match
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default ProviderChatMentionTextArea;
