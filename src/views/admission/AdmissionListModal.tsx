import { memo, useCallback } from 'react';
import { CModal, CModalBody } from "@coreui/react-pro";

import AdmissionManager from "../../views/admission/AdmissionManager";

import { ModalHeader } from "../../components/modals/ModalHeader";

interface AdmissionListModalProps {
  patient: any,
  fetchData: any | undefined,
  showModal: boolean,
  handleClose: () => void,
  patientId: string,
  orgId?: string
}

const AdmissionListModal = ({patient, fetchData, showModal, handleClose, patientId, orgId}:AdmissionListModalProps) => {
  const onClosehandler = useCallback(() => {
    fetchData();
    handleClose()
  },[fetchData, handleClose])

  return (
    <CModal scrollable size="xl" alignment="center" backdrop="static" visible={showModal} onClose={onClosehandler}>
        <ModalHeader titleCode="admission.texts.admission" />
        <div style={{ overflowY: "scroll", backgroundColor: "#F3F4F6" }}>
        <CModalBody>
          <AdmissionManager patientId={patientId} orgId={orgId} patient={patient}/>
        </CModalBody>
        </div>
    </CModal>
  )
}

export default memo(AdmissionListModal);
