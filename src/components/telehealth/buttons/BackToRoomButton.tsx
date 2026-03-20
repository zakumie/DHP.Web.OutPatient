import { IconButton, Tooltip } from '@mui/material';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';

import { t } from 'i18next';

interface BackToRoomButtonProps {
    backToRoomClick: () => void;
}

const BackToRoomButton = ({ backToRoomClick }: BackToRoomButtonProps) => {

    return (
        <Tooltip title={<div>{t('patient.telehealth.backToRoom')}</div>}>
            <IconButton
                edge="start"
                color="inherit"
                className='toolbar-buttons'
                onClick={(backToRoomClick)}
            >
                <ZoomOutMapIcon fontSize="inherit" style={{ color: "white" }} />
            </IconButton>
        </Tooltip>
    );
}

export default BackToRoomButton