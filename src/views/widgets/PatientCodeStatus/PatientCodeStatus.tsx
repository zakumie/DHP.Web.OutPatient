import { useState } from 'react';
import { t } from "i18next";
import  { IPatientCodeStatus } from 'services/PersonService';
import PatientCodeStatusModal from "./PatientCodeStatusModal";
import { usePatientCodeStatus } from './usePatientCodeStatus';
import OverflowToolTip from "components/tooltip/OverflowTooltip";

type TPatientCodeStatusProps = {
  patientId:string
}

const PatientCodeStatus = ({patientId}: TPatientCodeStatusProps) => {
  const [ isModalVisible, setIsModalVisible ] = useState<boolean>(false);
  const { codeStatuses }: { codeStatuses: IPatientCodeStatus[] } = usePatientCodeStatus(patientId);

  const onOpenModal = () => {
    setIsModalVisible(true);
  }

  const onCloseModal = () => {
    setIsModalVisible(false)
  }

  return (
    <>
      <div className="header-row">
        <div className="patient-header-field"
          style={{
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
            color: codeStatuses.length ? "#0000EE" : "#6B7A99",
            textDecoration: codeStatuses.length ? 'underline' : "normal",
            cursor: codeStatuses.length ? "pointer" : "default",
          }}
          onClick={onOpenModal}
        >
          {t("patient.codeStatus.codeLabel")}:
        </div>
        <div className="patient-header-field-details"
          style={{
            textOverflow: "ellipsis",
            overflow: "hidden",
            fontSize: "0.75rem",
            paddingLeft: "0px"
          }}
        >
          {codeStatuses.some((codeStatus: IPatientCodeStatus) => codeStatus.status !== "deleted") ? (
            <OverflowToolTip
              title={codeStatuses[0].code}
              placement="top"
              arrow
            >
              <b className='text-truncate'>{codeStatuses[0].code}</b>
            </OverflowToolTip>
          ) : (<b>-</b>)}
        </div>
      </div>
      {Boolean(codeStatuses.length) && (
        <PatientCodeStatusModal
          isVisible={isModalVisible}
          handleClose={onCloseModal}
          codeStatuses={codeStatuses}
        />
      )}
    </>
  );
}

export default PatientCodeStatus;