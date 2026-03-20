import { useEffect, useState } from 'react';
import CreateChatModal from './CreateChatModal';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { chatProviderItemId } from "constants/globalConstants";
import MessageOutlinedIcon from '@mui/icons-material/MessageOutlined';
import { messagingHelper } from 'views/messaging/MessagingHelper';
interface PatientChatButtonInterface {
    providedPatient: any,
    admission: any,
    encounterId?: string
}
function PatientChatButton({ providedPatient, admission, encounterId }: PatientChatButtonInterface) {
    const [isOpenCreateProviderChat, setOpenCreateProviderChat] = useState<boolean>(false);
    const menuStructureSelector = useSelector((state: RootState) => state.auth.menuStructure);
    const [hasAssignFunction, setHasAssignFunction] = useState<boolean>(false);
    useEffect(() => {
        const hasAssignFunction = messagingHelper.getAssignFunction(chatProviderItemId, menuStructureSelector);
        setHasAssignFunction(hasAssignFunction);
    }, [])
    if (!hasAssignFunction) { return null; }
    return (
        <div>
            <MessageOutlinedIcon
                style={{ cursor: 'pointer', color: '#6B7A99', fontSize: '16px' }}
                onClick={() => setOpenCreateProviderChat(true)}
            />
            {isOpenCreateProviderChat ? (<CreateChatModal
                handleCloseModal={() => { setOpenCreateProviderChat(false); }}
                providerPatient={providedPatient}
                facilityId={admission && admission.orgId}
                encounterId={encounterId}
                admissionId={admission && admission.id} />) : null}
        </div>
    )
}
export default PatientChatButton;