import CIcon from '@coreui/icons-react';
import { CSSProperties, useContext } from 'react';
import { ChatContext } from '../../contexts/ChatContext';
import { cilX } from "@coreui/icons"
import { t } from 'i18next';

export default function ChatWindowHeader() {

  const { setIsChatWindowOpen } = useContext(ChatContext);

    const containerStyle: CSSProperties = {
        height: '56px',
        background: '#F4F4F6',
        borderBottom: '1px solid #E4E7E9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 1em',
    }

    return (
        <div style={containerStyle}>
            <div style={{ fontWeight: 'bold' }}>
                {t('patient.telehealth.chat')}
            </div>
            <CIcon icon={cilX} style={{cursor: 'pointer'}} onClick={() => setIsChatWindowOpen(false)}/>
        </div>
    )

}
