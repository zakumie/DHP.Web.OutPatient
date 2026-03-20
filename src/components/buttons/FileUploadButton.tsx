import React, { useEffect, useRef, useState } from 'react';
import { styled } from '@mui/material/styles';
import Button from '@mui/material/Button';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import UploadIcon from '@mui/icons-material/Upload';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';


interface FileUploadButtonProps {
    label?: string;
    defaultFile?: string;
    onChange: (file: File | null) => void;
    accept?: string;
    icon?: 'cloud' | 'upload';
    required?: boolean;
    value?: File | null;
    disabled?: boolean;
}

const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});

const FileUploadButton: React.FC<FileUploadButtonProps> = ({
    label = 'Upload',
    defaultFile,
    onChange,
    accept = '*',
    icon = 'cloud',
    required = false,
    value,
    disabled = false
}) => {
    const [fileName, setFileName] = useState<string>(defaultFile || '');
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        if (value instanceof File) {
            setFileName(value.name);
        } else if (!value) {
            setFileName(defaultFile ?? '');
            if (inputRef.current) inputRef.current.value = '';
        }
    }, [defaultFile, value]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const file = files[0];

            if (accept && accept !== "*") {
                const allowedExtensions = accept
                    .split(",")
                    .map(ext => ext.trim().toLowerCase().replace(".", ""));
                const fileExtension = file.name.split(".").pop()?.toLowerCase();
                
                if (fileExtension && !allowedExtensions.includes(fileExtension)) {
                    setError(`Invalid file type. Only ${allowedExtensions.join(", ")} file(s) are allowed.`);
                    event.target.value = "";
                    setFileName(defaultFile ?? '');
                    onChange(null);
                    return;
                }
            }

            setFileName(file.name);
            setError('');
            onChange?.(file);
        } else {
            setFileName('');
            setError('');
            onChange?.(null);
        }
    };

    const renderIcon = () => {
        switch (icon) {
            case 'upload':
                return <UploadIcon />;
            case 'cloud':
            default:
                return <CloudUploadIcon />;
        }
    };

    return (
        <Box display="flex" alignItems="center" gap={2}>
            {error.length > 0 ? (
                <Typography variant="body2" color="error" noWrap sx={{ maxWidth: 500 }}>
                    {error}
                </Typography>
            ) : fileName ? (
                <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2" color="textSecondary" noWrap sx={{ maxWidth: 500 }} >
                        {fileName}
                    </Typography>
                    <IconButton
                        size="small"
                        aria-label="remove file"
                        disabled={disabled}
                        onClick={() => {
                            setFileName('');
                            setError('');
                            onChange(null);
                            if (inputRef.current) inputRef.current.value = '';
                        }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>
            ) : null}
            <Button
                className="btn-outline-default"
                component="label"
                role={undefined}
                variant="contained"
                tabIndex={-1}
                startIcon={renderIcon()}
                disabled={disabled}
                sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    padding: (theme) => theme.spacing(1.25, 3),
                    backgroundColor: (theme) => theme.palette.primary.main,
                    color: (theme) => theme.palette.primary.contrastText,
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                    '&:hover': {
                        backgroundColor: (theme) => theme.palette.primary.dark,
                        boxShadow: '0 6px 14px rgba(0, 0, 0, 0.15)',
                        transform: 'translateY(-1px)',
                    },
                    transition: 'all 0.25s ease-in-out',
                }}
            >
                {label}
                <VisuallyHiddenInput
                    ref={inputRef}
                    required={required && !defaultFile}
                    type="file"
                    accept={accept}
                    disabled={disabled}
                    onChange={handleFileChange}
                />
            </Button>
        </Box>
    );
};

export default FileUploadButton;
