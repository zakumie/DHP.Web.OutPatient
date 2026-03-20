import { CButton, CCol, CForm, CModal, CModalBody, CRow } from "@coreui/react-pro"
import { t } from "i18next"
import logo from '../../assets/images/brand/alteavertical.png'
import { useEffect, useState, FormEvent } from "react"
import { VideoPreview } from "./VideoPreview"
import { ToggleVideoButton } from "./buttons/ToggleVideoButton"
import { ToggleAudioButton } from "./buttons/ToggleAudioButton"
import { ToggleSettingsButton } from "./buttons/ToggleSettingsButton"
import { useVideoContext } from "../../hooks/useCustomContexts"
import { ModalHeader } from "../modals/ModalHeader"

interface ConfirmInfoProps {
    undo: () => void
    fullName: string
    handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>
}

export const ConfirmInfo = ({undo, fullName, handleSubmit}: ConfirmInfoProps) => {

    enum ConfirmState {
        confirmName,
        confirmDevice
    }

    const [confirmStateStep] = useState(ConfirmState.confirmDevice)

    const { isAcquiringLocalTracks, isConnecting, getAudioAndVideoTracks } = useVideoContext()
    const disabled = isAcquiringLocalTracks || isConnecting

    useEffect(() => {
        if (confirmStateStep === ConfirmState.confirmDevice) {
            getAudioAndVideoTracks()
        }
    }, [getAudioAndVideoTracks, confirmStateStep])

    return (
        <CModal size="lg" alignment="center" backdrop="static" visible onClose={undo}>
            {
                confirmStateStep === ConfirmState.confirmDevice && <ModalHeader titleCode="patient.telehealth.verifysettings"/>
            }
            <CModalBody className="form-body">
                <CRow>
                    <CCol md={4} className="d-flex align-items-center justify-content-center">
                        <img src={logo} className="w-75 mb-2 mt-2 ms-2 me-2"/>
                    </CCol>
                    <CCol md={8}>
                        {
                            confirmStateStep === ConfirmState.confirmDevice &&
                            <CForm className="h-100" onSubmit={handleSubmit}>
                                <div className="h-100">
                                    <CRow className="h-75">
                                        <CCol md={8}>
                                            <VideoPreview name={fullName}/>
                                        </CCol>
                                        <CCol md={4}>
                                            <CRow>
                                                <CCol md={12}>
                                                    <ToggleVideoButton />
                                                </CCol>
                                            </CRow>
                                            <br/>
                                            <CRow>
                                                <CCol md={12}>
                                                    <ToggleAudioButton />
                                                </CCol>
                                            </CRow>
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-3">
                                        <CCol xs={12}>
                                            <ToggleSettingsButton />
                                            <CButton type="submit" disabled={disabled} className='float-right btn-main'>{t('patient.telehealth.verifiedjoin')}</CButton>
                                        </CCol>
                                    </CRow>
                                </div>
                            </CForm>
                        }
                    </CCol>
                </CRow>
            </CModalBody>
        </CModal>
    )
    
}
