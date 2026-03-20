import { TableTitleProps } from "./Tables.type"

export const TableTitle = ({title, count, actions, align, inactive, onClick, style, className}: TableTitleProps) => {
    return (
        <div
            className={className}
            style={{
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'nowrap',
                float: `${align ? align : "left"}`,
                cursor: onClick ? "pointer" : "default",
                ...style
            }}
            onClick={onClick}
        >
            <span style={{ color: inactive ? "" : "#000000", fontSize: "14px", fontWeight: '600' }}>{title}</span>
            &nbsp;{count !== undefined && <span style={{ color: "gray" }}> ({count})</span>}
            {actions && <span>{actions}</span>}
        </div>
    )
}