import { useSelector } from 'react-redux';
import { GlobalContextProvider } from '../../contexts/GlobalContext';
import { RootState } from '../../reducers';
import { CurrentUserProvider } from 'modules/current-user';
import VideoRoom from './VideoRoom';
import { RoomProvider } from '../../contexts/RoomContext';


function TeleHealth() {
    const systemUser = useSelector((state: RootState) => state.auth.user);

    return (
        <RoomProvider>
            <GlobalContextProvider>
                <CurrentUserProvider value={systemUser}>                
                        <VideoRoom />                              
                </CurrentUserProvider>
            </GlobalContextProvider>
        </RoomProvider>  
    );

}

export default TeleHealth 
