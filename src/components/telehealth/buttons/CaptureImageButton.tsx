import { CircularProgress, IconButton, Tooltip } from '@mui/material';
import CameraAltIcon from '@mui/icons-material/CameraAlt';

import { useState } from 'react'
import { t } from 'i18next';

interface CaptureImageButtonProps {
    captureImage: () => void;
}

const CaptureImageButton = ({ captureImage }: CaptureImageButtonProps) => {
    const [isCapturing, setIsCapturing] = useState(false);

    const handleCaptureClick = async () => {
        setIsCapturing(true);
        try {
            await captureImage();
        } finally {
            setIsCapturing(false);
        }
    };

    return (
        <Tooltip title={<div>{t('patient.telehealth.capturepatientimage')}</div>}>
            <IconButton
                edge="start"
                color="inherit"
                aria-label="videoCamera"
                className='toolbar-buttons'
                disabled={isCapturing}
                onClick={(handleCaptureClick)}
            >
                {isCapturing ? (
                    <CircularProgress size={24} style={{ color: "white" }} />
                ) : (
                    <CameraAltIcon fontSize="inherit" style={{ color: "white" }} />
                )}
            </IconButton>
        </Tooltip>
    );
}

export default CaptureImageButton