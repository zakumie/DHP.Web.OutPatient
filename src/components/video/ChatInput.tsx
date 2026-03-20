import { ChangeEvent, useEffect, useRef, useState, KeyboardEvent } from 'react';
import { Conversation } from '@twilio/conversations';
import TextAreaControl from '../form/TextAreaControl';
import ActionButton from '../buttons/ActionButton';
import { t } from 'i18next';


interface ChatInputProps {
    conversation: Conversation;
    isChatWindowOpen: boolean;
}

export default function ChatInput({ conversation, isChatWindowOpen }: ChatInputProps) {

    const [messageBody, setMessageBody] = useState("");
    const isValidMessage = /\S/.test(messageBody);
    const textInputRef = useRef<HTMLTextAreaElement>(null);
    const [isTextareaFocused, setIsTextareaFocused] = useState(false);
    const handleFocus = () => setIsTextareaFocused(true)
    const handleBlur = () => setIsTextareaFocused(false)

    useEffect(() => {
        if (isChatWindowOpen) {
            textInputRef.current?.focus();
        }
    }, [isChatWindowOpen]);

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
        setMessageBody(event.target.value);
    };

    const handleReturnKeyPress = (event: KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            event.stopPropagation()
            handleSendMessage(messageBody);
        }
    };

    const handleSendMessage = (message: string) => {
        if (isValidMessage) {
            conversation.sendMessage(message.trim());
            setMessageBody("");
        }
    };

    return (
        <div style={{borderTop: '1px solid #e4e7e9',
        borderBottom: '1px solid #e4e7e9',
        padding: '1em 1.2em 1em'}}>
            <div style={{
                    marginTop: '0.4em',
                    padding: '0.48em 0.7em',
                    border: '2px solid transparent'
            }}>
                <TextAreaControl
                    inputId='chatInput'
                    inputClassName='app-form-input'
                    inputLabel={t('patient.telehealth.sendmessage')}
                    onKeyPress={handleReturnKeyPress}
                    onChangeEvent={handleChange}
                    defaultValue={messageBody}
                    inputRef={textInputRef}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />
            </div>
            <ActionButton
                onClick={() => handleSendMessage(messageBody)}
                color="primary"
                inputClassName='btn-main'
                disabled={!isValidMessage}
                text={t('patient.telehealth.send')}
            />
        </div>
    );
}
