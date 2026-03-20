import { CCard, CCardBody, CCol, CRow } from "@coreui/react-pro";
import { useParams } from "react-router-dom";
import AdmissionManager from "../../views/admission/AdmissionManager";


function Admissions(props: { patientId? : string, orgId? : string}) {
  const { id = props.patientId } = useParams();
  const { orgId = props.orgId } = useParams();

  return (
    <CCard className="min-vh-100-calc">
      <CCardBody>
        <CRow>
          <CCol xs={12}>
            <CCard>
              <CCardBody>
                {/* {id ? <AdmissionManager patientId={id} orgId={orgId} /> : null} */}
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CCardBody>
    </CCard>
  );
}

export default Admissions;