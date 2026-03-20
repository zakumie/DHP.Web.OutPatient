import { TextareaAutosize } from "@mui/material";
import { CSSProperties, FocusEvent } from "react";
import TextAreaAutocompleteOptions from "./TextAreaAutocompleteOptions";
import { InputAttributes, useMacroInput } from "hooks/useMacroInput";

type TTemplate = 'progress-note' | 'notes';

interface MacroTextAreaProps extends InputAttributes<HTMLTextAreaElement> {
    value: string
    setValue: (value: string) => void;
    template: TTemplate;
    maxLength?: number;
    readOnly?: boolean;
    minRows?: number;
    onFocus?: (e: FocusEvent<HTMLTextAreaElement, Element>) => void;
    onBlur?: (e: FocusEvent<HTMLTextAreaElement, Element>) => void;
    onChange?: (value: string) => void;
    /** Enable debounced onChange callback. true = 500ms, number = custom delay in ms */
    debounce?: boolean | number;
    className?: string
    style?: CSSProperties
}

export const MacroTextArea = ({
    value,
    setValue,
    template,
    onFocus,
    onBlur,
    onChange,
    debounce: debounceOption,
    readOnly,
    minRows,
    maxLength,
    className,
    style,
    ...attributes
}: MacroTextAreaProps) => {
    const {
        handleTextAreaOnBlur,
        handleTextAreaOnFocus,
        handleInput,
        textAreaValue,
        handleKeyDown,
        onClickOptionHandler,
        inputRef,
        options,
        focused,
        listWrapperRef,
        selected,
        macroLibrary
    } = useMacroInput<HTMLTextAreaElement>(
        value,
        setValue,
        template,
        attributes["data-functionid"],
        attributes.disabled,
        undefined,
        onFocus,
        onBlur,
        onChange,
        debounceOption,
    );

    return (
        <div style={{position: "relative", display: "flex"}}>
            <TextareaAutosize
                ref={inputRef}
                onFocus={handleTextAreaOnFocus}
                onBlur={handleTextAreaOnBlur}
                defaultValue={attributes.id === "input-el-his-history-interval-history" ? "" : textAreaValue}
                value={textAreaValue}
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                readOnly={readOnly}
                minRows={minRows}
                maxLength={maxLength}
                className={`macro-text-area${className ? ` ${className}` : ""}`}
                style={style}
                {...attributes}
            />
            {options.length > 0 && focused && (
                <TextAreaAutocompleteOptions
                    textAreaRef={inputRef}
                    listWrapperRef={listWrapperRef}
                    options={options}
                    selected={selected}
                    onClickOptionHandler={onClickOptionHandler}
                    dotPhraseLibrary={macroLibrary}
                />
            )}
        </div>
    )

}