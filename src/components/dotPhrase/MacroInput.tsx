import { ChangeEvent, CSSProperties, FocusEvent, KeyboardEventHandler } from "react";
import TextAreaAutocompleteOptions from "../dotPhrase/TextAreaAutocompleteOptions";
import { InputAttributes, useMacroInput } from "hooks/useMacroInput";

type TTemplate = 'progress-note' | 'notes';

interface MacroInputProps extends InputAttributes<HTMLInputElement> {
    value: string
    setValue: (value: string) => void;
    template: TTemplate;
    maxLength?: number;
    readOnly?: boolean;
    className?: string;
    style?: CSSProperties;
    onFocus?: (e: FocusEvent<HTMLInputElement, Element>) => void;
    onBlur?: (e: FocusEvent<HTMLInputElement, Element>) => void;
    onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    parentDisplayStyle?: CSSProperties["display"]
    required?: boolean;
    overrideClassName?: boolean;
    onKeyPress?: KeyboardEventHandler<HTMLInputElement>;
    autoSetValue?: boolean;
}

export const MacroInput = ({value, setValue, template, onFocus, onBlur, readOnly, maxLength, className, style, placeholder, required, parentDisplayStyle, overrideClassName, onKeyPress, onChange, autoSetValue, ...attributes}: MacroInputProps) => {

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
    } = useMacroInput<HTMLInputElement>(value, setValue, template, attributes["data-functionid"], attributes.disabled, autoSetValue, onFocus, onBlur)

    return (
        <div style={{position: "relative", display: parentDisplayStyle ?? "flex"}} className={overrideClassName ? "h-100" : ""}>
            <input
                ref={inputRef}
                onFocus={handleTextAreaOnFocus}
                onBlur={handleTextAreaOnBlur}
                defaultValue={attributes.id === "input-el-his-history-interval-history" ? "" : textAreaValue}
                value={textAreaValue}
                onInput={handleInput}
                placeholder={placeholder}
                onKeyPress={onKeyPress}
                onChange={onChange}
                onKeyDown={handleKeyDown}
                style={style}
                readOnly={readOnly}
                maxLength={maxLength}
                required={required}
                className={overrideClassName ? className : `macro-text-area${className ? ` ${className}` : ""}`}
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