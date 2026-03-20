import { useSelector } from 'react-redux';
import Box from '@mui/material/Box';

import PictureItem from '../items/PictureItem'
import { RootState } from '../../reducers';

const AppHeaderUser = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    return(
        <Box sx={{ position: 'relative' }} style={{ marginTop: '5px' }}>
            <div style={{display: "flex"}}>
                <span style={{marginRight: "10px"}}>
                    <PictureItem size="small" />
                </span> 
                <span>
                    <div>{(user?.fullname)??(user?.username)}</div>
                    <div>{user?.email??user?.username}</div>
                </span>
            </div>
        </Box>
    )
}

export default AppHeaderUser;