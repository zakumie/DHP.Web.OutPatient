import { CTooltip } from '@coreui/react-pro';
import React, { useEffect, useRef, memo, CSSProperties } from 'react';
import { HasUserPermission } from '../../helpers/GlobalHelper';
import person from '../../assets/images/avatars/default-person.png'
import editLogo from '../../assets/images/patient-icons/edit.png'
import { useMultiState } from '../../hooks/useMultiState';
import PersonService from '../../services/PersonService';
import appsettings from "../../appsettings"
import endpoints from '../../services/endpoints.json'
import configData from '../../config.json'
import ProgressiveImage from "react-progressive-graceful-image";
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { isAllowedImage } from 'utils/imageUtils';
import { useAlerts } from 'hooks/useAlert';

interface PatientImageProps {
    patientId: string,
    size?: 'xs' | 'sm' | 'lg',
    style?: CSSProperties
}

const PatientImage = ({ patientId, size = 'lg', style }: PatientImageProps) => {
    const alertManager = useAlerts();

    const globalInfo = useGlobalContext();
    const personService = new PersonService()
    const inputOpenFileRef = useRef<HTMLInputElement | null>(null)
    const initialState = {
        patientImg: undefined as string | undefined
    }

    const { componentState, handleIndividualChange } = useMultiState(initialState)

    const showOpenFileDlg = () => {
        if (inputOpenFileRef.current) {
            inputOpenFileRef.current.click()
        }
    }

    const onImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if(!patientId || !event.target.files || event.target.files.length === 0){
            alertManager.showWarning("No file selected or patient ID is missing.");
            return;
        }

        const file = event.target.files[0];
        const validationResult = await isAllowedImage(file);
        if (!validationResult.success) {
            alertManager.showWarning(validationResult.errors[0].description + " Please select a JPEG, PNG, or WEBP image under 5 MB.");
            return;
        }

        const formData = new FormData();
        formData.append("personId", patientId);
        formData.append("file", file);
        await personService.uploadPhoto(formData).then(() => {
            handleIndividualChange(`${appsettings.API_URL}${endpoints.GETPERSONPHOTO_URL}/${patientId}?v=` + Math.random().toString(), "patientImg")
        })
    };

    useEffect(() => {
        if(patientId.length > 0){
            handleIndividualChange(`${appsettings.API_URL}${endpoints.GETPERSONPHOTO_URL}/${patientId}`,'patientImg');
        }
    },[patientId]);

    return (
        <div className={`person-image-container person-image-container-${size}`} style={{ ...style }}>
            <ProgressiveImage src={componentState.patientImg ?? person} placeholder={person}>
                {(src: string, loading: boolean) => (
                    <img 
                        className={
                            `person-image-${size} position-relative ${(loading || !componentState.patientImg) ? 'image-loading' : ''}`
                        } 
                        src={src} 
                        alt={"PatientImage"} 
                        onError={(e: any) => { e.target.src = person }} 
                        style={{
                            boxShadow: "0px 0px 0px 0",
                            borderRadius: "0px"
                        }}
                    />
                )}
            </ProgressiveImage>
            {HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions) ?
                <CTooltip content="Edit Image">
                    <div className="edit-logo-container">
                        <img className="edit-logo" src={editLogo} onClick={showOpenFileDlg} alt="Edit Image" />
                    </div>
                </CTooltip> :
                null
            }
            <input 
                ref={inputOpenFileRef} 
                type="file" 
                name="myImage" 
                onChange={onImageChange} 
                className="d-none" 
                title={"Edit Image"}
                accept="image/*,.jpg,.jpeg,.png,.webp"
                />
        </div>
    );
}

export default memo(PatientImage);