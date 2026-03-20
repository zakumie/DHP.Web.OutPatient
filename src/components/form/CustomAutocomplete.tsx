import React from 'react';
import {
    Autocomplete,
    TextField,
    AutocompleteChangeReason,
    AutocompleteChangeDetails,
    Tooltip,
    Checkbox
} from "@mui/material";
import { SelectOption } from "./SelectControl";

export interface CustomAutocompleteProps<T extends SelectOption> {
    value: T | T[] | undefined;
    onChange: (
        event: React.SyntheticEvent,
        value: T | T[] | null,
        reason: AutocompleteChangeReason,
        details?: AutocompleteChangeDetails<T>
    ) => void;
    options: T[];
    placeholder: string;
    ariaLabel: string;
    disableClearable?: boolean;
    multiple?: boolean;
    limitTags?: number;
    showTooltip?: boolean;
    withCheckbox?: boolean;
}

const CustomAutocomplete = <T extends SelectOption>({
    value,
    onChange,
    options,
    placeholder,
    ariaLabel,
    disableClearable = true,
    multiple = false,
    limitTags = 2,
    showTooltip = false,
    withCheckbox = false,
}: CustomAutocompleteProps<T>): JSX.Element => {
    // Generate tooltip content for multiple selections
    const getTooltipContent = () => {
        if (!multiple || !Array.isArray(value) || value.length <= limitTags) {
            return '';
        }

        return (
            <>
                {value.map((item, index) => (
                    <div key={item.value}>
                        {item.label}
                        {index < value.length - 1 && <br />}
                    </div>
                ))}
            </>
        );
    };

    const autocompleteComponent = (
        <Autocomplete
            aria-label={ariaLabel}
            disableClearable={disableClearable}
            disableCloseOnSelect={multiple && withCheckbox}
            value={value}
            onChange={onChange}
            options={options}
            multiple={multiple}
            limitTags={multiple ? limitTags : undefined}
            getOptionLabel={(option) => option.label!}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            renderInput={(params) => <TextField {...params} placeholder={placeholder} variant="outlined" />}
            renderOption={multiple && withCheckbox ? (props, option, { selected }) => (
                <li {...props}>
                    <Checkbox
                        style={{ marginRight: 8 }}
                        checked={selected}
                    />
                    {option.label}
                </li>
            ) : undefined}
            size="small"
            componentsProps={{
                paper: {
                    sx: {
                        fontSize: '12px !important',
                        color: '#2c384a'
                    }
                }
            }}
            sx={{
                '& .MuiTextField-root': {
                    height: 'auto',
                },
                '& .MuiOutlinedInput-root': {
                    height: 'auto !important',
                    borderRadius: '5px',
                    padding: '0 !important',
                    '& fieldset': {
                        borderColor: '#b1b7c1',
                    },
                    '&:hover fieldset': {
                        borderColor: '#b1b7c1',
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: '#b1b7c1',
                    },
                },
                '& .MuiAutocomplete-input': {
                    padding: '6px 12px !important',
                    marginTop: '-4px !important',
                    fontSize: '12px !important'
                }
            }}
        />
    );

    if (showTooltip && multiple && Array.isArray(value) && value.length > limitTags) {
        return (
            <Tooltip title={getTooltipContent()} arrow placement="top">
                <div>{autocompleteComponent}</div>
            </Tooltip>
        );
    }

    return autocompleteComponent;
};

export default CustomAutocomplete;
