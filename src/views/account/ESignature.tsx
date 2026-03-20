import { CCard, CCardBody, CCol, CRow } from "@coreui/react-pro";
import { t } from "i18next";
import { useContext, useEffect, useState } from "react";
import ReactSignatureCanvas from "react-signature-canvas";
import { User } from "../../services/AdministrationService";

import endpoints from "../../services/endpoints.json";
import { GlobalContext } from "../../contexts/GlobalContext";
import appsettings from "../../appsettings";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import UserService from "../../services/UserService";
import { PrimaryButton, PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { SVN_USER_SIGNATURE } from "constants/globalConstants";

interface ESignatureProps {
    user: User,
    callBack?: any,
    allowEdit?: boolean
}

export const ESignature = ({callBack, user, allowEdit = true} : ESignatureProps) => {
    let signaturePad = {} as ReactSignatureCanvas | null

    const [signature, setSignature] = useState<string | undefined>(user.signature ?? undefined)
    const [isLoading, setLoading] = useState(false);
    const [showCanvas, setShowCanvas] = useState(user.signature ? false : true)
    const [imgSrc, setImgSrc] = useState(() => {
        const cached = sessionStorage.getItem(SVN_USER_SIGNATURE);
        if (cached) return cached;
        return undefined;
    });
    const handleOpenCanvas = () => setShowCanvas(true)
    const handleCloseCanvas = () => setShowCanvas(false)

    const userService = new UserService()
    const globalInfo = useContext(GlobalContext);

    useEffect(() => {
        if (!imgSrc && user.signature) {
            const url = `${appsettings.API_URL}${endpoints.USER_GET_SIGNATURE}?${Math.random()}`;
            fetch(url, { credentials: "include" })
                .then(async (res) => {
                    if (!res.ok) return;
                    const blob = await res.blob();
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const dataUrl = reader.result as string;
                        setImgSrc(dataUrl);
                        sessionStorage.setItem(SVN_USER_SIGNATURE, dataUrl);
                    };
                    reader.readAsDataURL(blob);
                })
                .catch(() => { setImgSrc(undefined) });
        }
    }, [imgSrc, user.signature]);

    const handleUpdate = async () => {
        setLoading(true);
        if (!signature){
            globalInfo?.setSeverityType(Severity.Error);
            globalInfo?.setNotificationMessage(t("profile.notifications.nosignatureprovided"));
            return;
        }

        await userService.UpdateSignature(signature).then((fileName) => {
            sessionStorage.setItem("__psv","8");
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t("profile.notifications.confirmsignature"))
            const dataUrl = signature as string;
            setImgSrc(dataUrl);
            sessionStorage.setItem(SVN_USER_SIGNATURE, dataUrl);
            setShowCanvas(false);

            if (callBack)
                callBack(fileName);
        });
        setLoading(false);
    }
    
    return (
        <CCard style={{ padding: "12px" }}>
            <div style={{ fontWeight: "bold", fontSize: "14px" }}>{t('profile.tabs.esignature')}</div>
            <CCardBody>
                {
                    showCanvas ?
                    <>
                        <CRow>
                            <CCol>
                                <ReactSignatureCanvas 
                                    ref={(ref) => {signaturePad = ref}} 
                                    onEnd={() => setSignature(signaturePad?.getTrimmedCanvas().toDataURL())} 
                                    penColor="black" 
                                    canvasProps={{width: 600, height: 200, style: { borderRadius: "4px", border: '2px solid #0070E4'}}} 
                                />
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol xs={6} style={{width: '625px'}}>
                                <PrimaryLoadingButton
                                    type="button"
                                    onClick={handleUpdate} 
                                    className="float-end ms-1"
                                    disabled={isLoading}
                                    loading={isLoading}
                                >
                                    {t('global.buttons.text.update')}
                                </PrimaryLoadingButton>
                                <TertiaryButton type="button" onClick={() => signaturePad?.clear()}>
                                    {t('global.buttons.text.clear')}
                                </TertiaryButton>
                                {
                                    user.signature && 
                                    <TertiaryButton onClick={handleCloseCanvas} className="float-end me-1">
                                        {t('global.buttons.text.close')}
                                    </TertiaryButton>
                                }
                            </CCol>
                        </CRow>                    
                    </>
                    :
                    <>
                        <CRow>
                            <CCol>
                                <img src={imgSrc} alt={`${user.fullname}'s signature`}/>
                            </CCol>
                        </CRow>
                        {allowEdit &&
                            <PrimaryButton onClick={handleOpenCanvas}>
                                {t('global.buttons.text.edit')}
                            </PrimaryButton>
                        }
                    </>
                }
            </CCardBody>
        </CCard>
    )
}