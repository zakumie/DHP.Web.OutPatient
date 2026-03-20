import { CSSProperties } from "react";
import CloseIcon from '@mui/icons-material/Close';

interface InputFieldTagProps {
    title: string;
    clearable: boolean;
    removeTag?: (name: string) => void;
    style?: CSSProperties
}

export const InputFieldTag = ({ title, clearable, style, removeTag }: InputFieldTagProps) => {

    return (
        <div className="input-field-tag" style={style}>
            <span className="line-clamp one" style={{ maxWidth: "100px" }}>{title}</span>
            {clearable && removeTag && <div style={{ cursor: "pointer" }} onClick={_ => removeTag(title)}><CloseIcon sx={{ width: "12px", height: "12px" }}/></div>}
        </div>
    )
    
}