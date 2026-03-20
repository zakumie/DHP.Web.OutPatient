import { useSelector } from 'react-redux';
import { RootState } from '../../reducers';
import appsettings from '../../appsettings';
import endpoints from '../../services/endpoints.json';

function PictureItem(props: { size: "normal" | "small" | "large"}) {
    const user = useSelector((state: RootState) => state.auth.user)
    let initials = (user?.firstname??" ").substring(0,1).toUpperCase() + (user?.lastname??" ").substring(0,1).toUpperCase();

    return (
     
        (user?.hasimage) ? 
        <img src={`${appsettings.API_URL}${endpoints.USER_GET_PHOTO}?${user.imageurl}`} alt="Person" className={'profile-image ' + props.size}></img>
        : <span className={'profile-image ' + props.size}>{initials}</span>   
    );
}

export default PictureItem;