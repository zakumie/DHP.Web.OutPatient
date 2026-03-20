import React from 'react';

interface DocumentIconProps {
    fileName?: string;
    fileType?: string;
    className?: string;
}

export function DocumentIcon({ fileName, fileType, className = '' }: DocumentIconProps) {
    const getFileExtension = (name: string): string => {
        const extension = name.split('.').pop()?.toLowerCase();
        return extension || '';
    };

    const getFileTypeConfig = (extension: string) => {
        switch (extension) {
            case 'pdf':
                return { color: '#dc3545', label: 'PDF' };
            case 'odt':
            case 'doc':
            case 'docx':
                return { color: '#2b5797', label: 'DOC' };
            case 'xls':
            case 'xlsx':
                return { color: '#107c41', label: 'XLS' };
            case 'ppt':
            case 'pptx':
                return { color: '#d24726', label: 'PPT' };
            case 'txt':
                return { color: '#6c757d', label: 'TXT' };
            case 'zip':
            case 'rar':
            case '7z':
                return { color: '#ffc107', label: 'ZIP' };
            case 'tif':
            case 'tiff':
                return { color: '#6f42c1', label: 'TIFF' };
            case 'heic':
            case 'heif':
                return { color: '#28a745', label: 'HEIC' };
            case 'bmp':
                return { color: '#fd7e14', label: 'BMP' };
            case 'gif':
                return { color: '#e83e8c', label: 'GIF' };
            case 'svg':
                return { color: '#6610f2', label: 'SVG' };
            default:
                return { color: '#17a2b8', label: extension.toUpperCase() || 'FILE' };
        }
    };

    const extension = fileName ? getFileExtension(fileName) : fileType?.toLowerCase() || '';
    const config = getFileTypeConfig(extension);
    
    return (
        <svg 
            className={className}
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: '100%', height: '100%' }}
        >
            <path 
                d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" 
                fill={config.color} 
                stroke={config.color} 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            <polyline 
                points="14,2 14,8 20,8" 
                stroke="white" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            <text 
                x="12" 
                y="16" 
                textAnchor="middle" 
                fill="white" 
                fontSize="4" 
                fontWeight="bold"
            >
                {config.label}
            </text>
        </svg>
    );
}
