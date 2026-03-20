import { ProviderChatView } from 'constants/enums'
import ProviderChatPage from 'pages/provider-chat/Chat'


interface DiscussionTabProps {
    patientId?: string,
    orgId?: string
}

function DiscussionTab({ patientId, orgId }: DiscussionTabProps) {

    return (
        <>
            <ProviderChatPage view={ProviderChatView.PATIENT_DETAIL} patientId={patientId} orgId={orgId}/>
        </>
    )
}

export default DiscussionTab