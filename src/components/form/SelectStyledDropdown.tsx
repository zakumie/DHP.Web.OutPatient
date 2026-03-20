import React, {ReactNode} from 'react'
import { FormControl, InputLabel, Select, MenuItem, SelectChangeEvent, CircularProgress, Box } from '@mui/material'
import { SelectOption } from './SelectControl';

export interface SelectRenderOption extends SelectOption {
    renderLabel?: ReactNode;
}

interface SelectStyledDropdownProps {
    value: string;
    onChange: (event: SelectChangeEvent<string>) => void;
    options: SelectRenderOption[];
    inputLabel?: string;
    label?: string;
    selectId?: string;
    fullWidth?: boolean;
    required?: boolean;
    size?: 'small' | 'medium';
    isLoading?: boolean;
}

export function SelectStyledDropdown({
    value, 
    onChange, 
    options,
    inputLabel,
    label,
    selectId,
    fullWidth = true,
    required = false,
    size = "small",
    isLoading = false
}: SelectStyledDropdownProps): JSX.Element {
    // Generate a random ID if selectId is not provided
    const fallbackId = React.useMemo(() => `select-${Math.random().toString(36).slice(2, 11)}`, []);
    const selectLabelId = `select-label-${selectId || fallbackId}`;
    
    // Custom handler to prevent selection of disabled items
    const handleChange = (event: SelectChangeEvent<string>) => {
        // Find if the selected option is disabled
        const selectedOption = options.find(option => option.value === event.target.value);

        if (selectedOption && !selectedOption.disabled) {
            onChange(event);
        }
    };

    return (
        <FormControl fullWidth={fullWidth} required={required} size={size }>
            <InputLabel
                id={selectLabelId}
                sx={{
                    fontSize: '12px',
                    '&.Mui-focused, &.MuiFormLabel-filled': {
                        transform: 'translate(14px, -7px) scale(0.75)'
                    }
                }}
            >
                {inputLabel}
            </InputLabel>
            <Select
                labelId={selectLabelId}
                id={selectId}
                value={value}
                label={label}
                onChange={handleChange}
                disabled={isLoading}
                sx={{
                    height: '40px',
                    marginTop: '5px',
                    '.MuiOutlinedInput-input': {
                        padding: '8px 14px',
                        fontSize: '10pt'
                    }
                }}
                endAdornment={
                    isLoading ? (
                        <Box sx={{ position: 'absolute', right: 24, display: 'flex', alignItems: 'center' }}>
                            <CircularProgress size={20} />
                        </Box>
                    ) : null
                }
            >
                {isLoading ? (
                    <MenuItem disabled value="">
                        Loading...
                    </MenuItem>
                ) : (
                    options.map((option) => (
                        <MenuItem
                            key={option.value}
                            value={option.value}
                            sx={{
                                minHeight: '30px',
                                padding: '4px 16px',
                                fontSize: '12px',
                            }}
                        >
                            {option.renderLabel ?? option.label}
                        </MenuItem>
                    ))
                )}
            </Select>
        </FormControl>
    )
}
