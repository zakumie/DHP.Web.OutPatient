import { useEffect, useState, VFC, memo } from "react";
import { CModal, CModalBody } from "@coreui/react-pro";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
import { ModalHeader } from "../../components/modals/ModalHeader";
import { ReactElement } from "react";
import { PatientPreviewDocument } from "./PatientPreviewDocument";
import { useCurrentUser } from 'modules/current-user';
import { User } from "services/AdministrationService";
import OrganizationService from "services/OrganizationService";
import brandLogoDefault from '../../assets/images/brand/Aarista-Logo.png';
const PatientPreviewModal: VFC<{
  patient: any,
  references: any,
  showModal: boolean,
  setShowModal: (showModal: boolean) => void
}> = ({ patient, references, showModal, setShowModal }) => {


  const [document, SetDocument] = useState<any>();
  const [, setBlob] = useState<Blob>()
  const user = useCurrentUser();

  const fetchImagBase64 = async (user: User) => {
    if (user?.orgid) {
      const organizationService = new OrganizationService();
      const response = await organizationService.GetOrganizationLogoBase64ById(user.orgid);
      return response;
    }
    else {
      return brandLogoDefault;
    }
  };

  const getPatientDocument = async (): Promise<ReactElement<any, any>> => {
    const brandLogo = await fetchImagBase64(user);
    // Get PDF document
    return <PatientPreviewDocument patient={patient} references={references} user={user} brandLogo={brandLogo || brandLogoDefault}/>;
  }

  useEffect(() => {
    const fetchData = async () => {
      const embeededDocument = await getPatientDocument();
      SetDocument(embeededDocument);
    }
    if (showModal) {
      fetchData();
    }
  }, [showModal]);

  return showModal && document
    ?
    <div>
      <CModal size="xl" scrollable={true} visible={showModal} onClose={() => setShowModal(false)}>
        <ModalHeader titleCode='Patient Detail Preview' />
        <CModalBody style={{ height: '100vh' }}>
          <div style={{ position: "relative", width: "100%", height: "95%" }}>
            <PDFViewer width='100%' height='95%' showToolbar={false}>
              {document}
            </PDFViewer>
          </div>
          <PDFDownloadLink document={document} fileName="somename.pdf">
            {(
              { blob, ..._ }) => {
              if (blob) {
                setBlob(blob)
              }
            }}
          </PDFDownloadLink>
        </CModalBody>
      </CModal>
    </div>
    : null;
};

export default memo(PatientPreviewModal);
