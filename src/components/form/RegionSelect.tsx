import { FormControl, InputLabel, Select, MenuItem, Checkbox } from "@mui/material";
import { SelectChangeEvent } from "@mui/material";

export interface RegionSelectOption {
    value: string;
    orgName: string;
    regionName: string;
    orgType: string;
    selected?: boolean;
}

interface RegionSelectProps {
    label?: string;
    value: string[];
    inputId: string;
    options: RegionSelectOption[];
    onChange?: (event: SelectChangeEvent<string[]>) => void;    
}

const RegionSelect = ({label, value, inputId, options, onChange}: RegionSelectProps) => {
    const ITEM_HEIGHT = 48;
    const ITEM_PADDING_TOP = 8;
    const MenuProps = {
        PaperProps: {
            style: {
                maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
                width: 250,
            },
        },
    };
    return (
        <>
            <FormControl variant="filled" sx={{ width: "100%" }} >
                <InputLabel 
                    ref={(el) => {
                        if (el) {
                            el.style.setProperty('top', '0px', 'important')
                        }
                    }} 
                    id={`${inputId}-label`}
                >
                    {label}
                </InputLabel>
                <Select
                    labelId={`${inputId}-label`}
                    id={inputId}
                    className="region-select"
                    multiple
                    value={value}
                    onChange={onChange}
                    renderValue={(value) => { 
                        const count = value.length;
                        return (
                            <div className="region-select-item">
                                {`${count} item${count < 2 ? "" : "s"} selected.`}
                            </div>
                        )
                    }}
                    MenuProps={MenuProps}
                >
                    {
                        options.map((option, index) => (
                            <MenuItem value={option.value} key={index}>
                                <Checkbox checked={value.includes(option.value)} />
                                <div className="region-select-item">
                                    {options.find((data) => data.value === option.value)?.orgName &&
                                    <span className="region-select-item-label">{options.find((data) => data.value === option.value)?.orgName}</span>
                                    }
                                    {options.find((data) => data.value === option.value)?.orgType &&
                                    <span className="region-select-item-label">{options.find((data) => data.value === option.value)?.orgType}</span>
                                    }
                                    <span className="region-select-item-label">{options.find((data) => data.value === option.value)?.regionName}</span>
                                </div>
                            </MenuItem>
                        ))
                    }
                </Select>
            </FormControl>
        </>
    )
}

export default RegionSelect;
