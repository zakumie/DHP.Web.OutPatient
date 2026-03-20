import { CTooltip } from '@coreui/react-pro';
import React, { useEffect, useRef } from 'react';
import organization from 'assets/images/brand/alteavertical.png'
import editLogo from 'assets/images/patient-icons/edit.png'
import ProgressiveImage from "react-progressive-graceful-image";
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { useMultiState } from 'hooks/useMultiState';
import configData from 'config.json'
import OrganizationService from 'services/OrganizationService';

interface LogoTabProps {
    orgId: string,
    size?: 'xs' | 'sm' | 'lg'
}

function LogoTab( { orgId, size = 'lg' }: LogoTabProps ) {
    const globalInfo = useGlobalContext();
    const organizationService = new OrganizationService()
    const inputOpenFileRef = useRef<HTMLInputElement | null>(null)
    const initialState = {
        orgLogo: undefined as string | undefined
    }

    const { componentState, handleIndividualChange } = useMultiState(initialState)

    const showOpenFileDlg = () => {
        if (inputOpenFileRef.current) {
            inputOpenFileRef.current.click()
        }
    }
    
    const getImage = async () => {
        if (orgId) {
            const organizationService = new OrganizationService();
            try {
                const response = await organizationService.GetOrganizationLogoBase64ById(orgId);
                handleIndividualChange(response, "orgLogo");
            } catch (error) {
                console.error("Error fetching image:", error);
            }
        }
    };

    const onImageChange = async ( event: React.ChangeEvent<HTMLInputElement> ) => {
        if (orgId && event.target.files && event.target.files[0]) {
            const formData = new FormData();
            formData.append("orgId", orgId);
            formData.append("file", event.target.files[0]);
            await organizationService.UploadOrdLogo(formData).then(async () => {
                getImage();
            })
        }
    };

    useEffect(() => {
        getImage();
    },[orgId])

    return (
        <div className={`person-image-container person-image-container-${size}`}>
            <ProgressiveImage src={componentState.orgLogo ?? organization} placeholder={organization}>
                {(src: string, loading: boolean) => (
                    <img 
                        className={
                            `organization-logo-${size} position-relative ${(loading || !componentState.orgLogo) ? 'image-loading' : ''}`
                        } 
                        src={src} 
                        alt={"OrganizationLogo"} 
                        onError={(e: any) => { e.target.src = organization }} 
                        style={{
                            boxShadow: "0px 0px 0px 0",
                            borderRadius: "0px"
                        }}
                    />
                )}
            </ProgressiveImage>
            {
                HasUserPermission(configData.PERMISSIONS.EDIT_ORGANIZATION, globalInfo?.Permissions) ?
                <CTooltip content="Edit Image">
                    <div className="edit-logo-container">
                        <img className="edit-logo" src={editLogo} onClick={showOpenFileDlg} alt="EditImage" />
                    </div>
                </CTooltip> :
                null
            }
            <input ref={inputOpenFileRef} type="file" name="myImage" onChange={onImageChange} className="d-none" />
        </div>
    );
}

export default LogoTab;