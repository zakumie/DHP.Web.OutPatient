import endpoints from "../../services/endpoints.json";
import appsettings from "../../appsettings";

interface ViewESignatureProps {
    userId: string,
    signaturePath?: string | null,
    height?: number,
    width?: number
}

export const ViewESignature = ({userId, signaturePath, height, width} : ViewESignatureProps) => {
    let imgSrc = signaturePath
      ? `${appsettings.API_URL}${endpoints.GET_USERSIGNATURE}/${userId}?signaturePath=${signaturePath}`
      : `${appsettings.API_URL}${endpoints.GET_USERSIGNATURE}/${userId}`;

    return (<img src={imgSrc} height={height} width={width} />)
}
