import { FocusEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import store from "store";
import { debounce } from "lodash";
import { DEFAULT_DEBOUNCE_MS } from "constants/globalConstants";

import {
    TrackedInput as TrackedInputProgressNote,
    TrackedInputDictionary as TrackedInputDictionaryProgressNote
} from "views/macros/inputTracker/trackedInput";
import {
    TrackedInput as TrackedInputNotes,
    TrackedInputDictionary as TrackedInputDictionaryNotes
} from "views/macros/inputTracker/trackedInput";
import {
    InputTrackerActionType as InputTrackerActionTypeProgressNote
} from "views/macros/inputTracker/inputTrackerAction";
import {
    InputTrackerActionType as InputTrackerActionTypeNotes
} from "views/macros/inputTracker/inputTrackerAction";
import { useDispatch, useSelector } from "react-redux";

type TTemplate = 'progress-note' | 'notes';

export interface InputAttributes<T> {
    id: string;
    ["data-keyphrase"]: string;
    ["data-functionid"]: string;
    onFocus?: ((e: FocusEvent<T, Element>) => void);
    onBlur?: ((e: FocusEvent<T, Element>) => void);
    disabled: boolean;
    autoFocus?: boolean;
  }

const getCurrentDotPhraseSubstring = (value: string, cursorPosition: number) => {
    const dotIndex = value.lastIndexOf('.', cursorPosition - 1);
    const substring = dotIndex !== -1 ? value.substring(dotIndex + 1, cursorPosition) : '';
    return substring;
}

export const useMacroInput = <T extends HTMLInputElement | HTMLTextAreaElement,>(
    value: string, 
    setValue: (value: string) => void, 
    template: TTemplate, 
    dataFunctionId: string,
    disabled: boolean,
    autoSetValue?: boolean,
    onFocus?: (e: FocusEvent<T, Element>) => void, 
    onBlur?: (e: FocusEvent<T, Element>) => void,
    onChange?: (value: string) => void,
    debounceOption?: boolean | number,
) => {

    const macroLibrary = store.getState().auth.macroLibrary;

    const debounceDelay = debounceOption === true ? DEFAULT_DEBOUNCE_MS : (typeof debounceOption === 'number' ? debounceOption : 0);
    const debouncedOnChange = useMemo(() => {
        if (!onChange) return undefined;
        return debounceOption ? debounce(onChange, debounceDelay) : onChange;
    }, [onChange, debounceOption, debounceDelay]);

    const macroKeys = Object.keys(macroLibrary);
    const [options, setOptions] = useState<string[]>([]);
    const [selected, setSelected] = useState<string>('');
    const [focused, setFocused] = useState<boolean>(false);
    const listWrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<T>(null);
  
    const [textAreaValue, setTextAreaValue] = useState(value);
    const [trackedInput, setTrackedInput] = useState<TrackedInputProgressNote | TrackedInputNotes | undefined>(undefined);
    //const inputSourceDictionary = useSelector<NotesState, TrackedInputDictionaryProgressNote | TrackedInputDictionaryNotes>((state: NotesState) => state.inputTrackerState);
    const [activeTrackedInput, setactiveTrackedInput] = useState<TrackedInputProgressNote | TrackedInputNotes | undefined>(undefined);
    const dispatch = useDispatch();

    useEffect(() => {
        setTextAreaValue(value)
    }, [value])

    useEffect(() => {
        // keep focus when clicking on 
        const handleClickOutside = (event: MouseEvent) => {
            if (
                inputRef.current &&
                !inputRef.current.contains(event.target as Node) &&
                document.activeElement === inputRef.current &&
                listWrapperRef.current &&
                listWrapperRef.current.contains(event.target as Node)
            ) {
                event.preventDefault()
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [inputRef]);

    const handleTextAreaOnFocus = useCallback((e: FocusEvent<T, Element>) => {
        setFocused(true);
        if (onFocus) {
            onFocus(e);
        }
    }, [onFocus])

    const updateTrackedInputSource = useCallback((newValue: string) => {
        if (!trackedInput || trackedInput.value === newValue) {
            return;
        }      
        let inputTrackerActionTypeDeleteSingle: InputTrackerActionTypeProgressNote | InputTrackerActionTypeNotes = InputTrackerActionTypeProgressNote.DeleteSingle;
        if (template === 'notes') {
            inputTrackerActionTypeDeleteSingle = InputTrackerActionTypeNotes.DeleteSingle;
        } 
        dispatch({
            type: inputTrackerActionTypeDeleteSingle, 
            payload: trackedInput
        });
    }, [trackedInput, dispatch, template])

    const handleTextAreaOnBlur = useCallback((e: FocusEvent<T, Element>) => {
        if (textAreaValue !== value) {
            updateTrackedInputSource(textAreaValue);
            setValue(textAreaValue);
        }
        setOptions([])
        setFocused(false);
        if (onBlur && textAreaValue !== value) {
            onBlur(e);
        }
    }, [onBlur, setValue, textAreaValue, updateTrackedInputSource, value])

    const syncTrackedInputSource = useCallback((newValue: string) => {
        if (!trackedInput) {
            return;
        }
        if (trackedInput.value === newValue) {
            if (activeTrackedInput) {
                trackedInput.normalId = activeTrackedInput.normalId;
                trackedInput.priorEncounterId = activeTrackedInput.priorEncounterId;
            }
        } else {
            trackedInput.normalId = null;
            trackedInput.priorEncounterId = null;
        }
        let inputTrackerActionTypeSetSingle: InputTrackerActionTypeProgressNote | InputTrackerActionTypeNotes = InputTrackerActionTypeProgressNote.SetSingle;
        if (template === 'notes') {
            inputTrackerActionTypeSetSingle = InputTrackerActionTypeNotes.SetSingle;
        }
        dispatch({
            type: inputTrackerActionTypeSetSingle, 
            payload: trackedInput
        });
    }, [activeTrackedInput, dispatch, template, trackedInput])
    
    const onReplaceMacro = useCallback((value: string, event: React.ChangeEvent<T>):string => {
        if (!value || event.target.selectionStart === null) {
            setOptions([]);
            return value
        }
        // get substring from the last dot and cursor position in the text and make options
        const substring = getCurrentDotPhraseSubstring(value, event.target.selectionStart);
        const options = substring.length ? macroKeys.filter(key => key.startsWith(substring.toLocaleLowerCase())) : []
        if (!options.length) {
          // reset if no options
            setOptions([]);
            return value;
        }
        setOptions(options);
        if (options.length === 1 && substring.length > 1) {
          // paste automatically if there is one option only
            const option = options[0];
            setOptions([]);
            return value.replace(`.${substring}`, `${macroLibrary[option]} `);
        }
        // bypass
        return value;
    }, [macroKeys, macroLibrary])
    
    const handleInput = useCallback((event: React.ChangeEvent<T>) => {
        let { value } = event.target;
        value = onReplaceMacro(value, event)
        setTextAreaValue(value);
        if (autoSetValue) {
            setValue(value)
        }
        syncTrackedInputSource(value);
        debouncedOnChange?.(value);
    }, [onReplaceMacro, syncTrackedInputSource, autoSetValue, debouncedOnChange])

    const onReplaceKeyByPhrase = useCallback((key: string) => {
        const inputElement = inputRef.current
        if (inputElement && inputElement.selectionStart) {
            const substring = getCurrentDotPhraseSubstring(textAreaValue, inputElement.selectionStart);
            let value: string = '';
            if (inputElement.selectionStart < textAreaValue.length) {
                // replace if the cursor position is before the end of the value
                value = textAreaValue.replace(`.${substring}`, `${macroLibrary[key]} `);
            } else {
                // replace the last substring if the cursor position is at the end
                value = textAreaValue.replace(new RegExp(`\\.${substring}$`), `${macroLibrary[key]} `);
            }
            setTextAreaValue(value);
            syncTrackedInputSource(value);
            setOptions([]);
        }
    }, [macroLibrary, syncTrackedInputSource, textAreaValue])
    
    const handleKeyDown = useCallback((e: React.KeyboardEvent<T>) => {
        if (options.length > 0 && focused && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
            e.preventDefault()
        }
        if (!options.length) {
            return;
        }
        if (e.key === 'ArrowDown') {
            if (!selected) {
                setSelected(options[0])
                return;
            }
            const currentIndex = options.indexOf(selected);
            if (currentIndex < options.length - 1) {
                setSelected(options[currentIndex + 1])
            }
        }
        if (e.key === 'ArrowUp') {
            if (!selected) {
                return;
            }
            const currentIndex = options.indexOf(selected);
            if (currentIndex > 0) {
                setSelected(options[currentIndex - 1])
            }
        }
        if (e.key === 'Enter') {
            const phraseKey = selected || options[0]
            onReplaceKeyByPhrase(phraseKey)
            setSelected(''); 
        }
    }, [focused, onReplaceKeyByPhrase, options, selected])
    
    // useEffect(() => {    
    //     if (!dataFunctionId || disabled) {
    //         return;
    //     }    
    //     if (inputSourceDictionary) {
    //         const trackedField = inputSourceDictionary[dataFunctionId];
    //         if (trackedField) {
    //             setTrackedInput(trackedField);
    //             if (!activeTrackedInput 
    //             || (trackedField.priorEncounterId !== null && activeTrackedInput.priorEncounterId !== trackedField.priorEncounterId)
    //             || (trackedField.normalId && activeTrackedInput.normalId !== trackedField.normalId)){
    //                 setactiveTrackedInput({...trackedField});
    //             }
    //         }
    //     }
    // }, [inputSourceDictionary, activeTrackedInput, dataFunctionId, disabled, textAreaValue]);
    
    const onClickOptionHandler = useCallback((key: string) => {
        onReplaceKeyByPhrase(key)
    }, [onReplaceKeyByPhrase])
    
    return {
        handleTextAreaOnFocus,
        handleTextAreaOnBlur,
        handleKeyDown,
        handleInput,
        onClickOptionHandler,
        inputRef,
        options,
        focused,
        listWrapperRef,
        selected,
        macroLibrary,
        textAreaValue
    }

}