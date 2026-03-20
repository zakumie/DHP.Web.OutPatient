import { CModalFooter, CRow, CCol } from "@coreui/react-pro";

interface ModalFooterProps {
    children: JSX.Element | JSX.Element[]
}

export const ModalFooter = ({children}: ModalFooterProps) => (

    <CModalFooter style={{ padding: '18px', borderTop: 0, marginTop: 0 }}>
        <CRow className="footer-row">
            <CCol md={12} style={{ padding: 0 }}>
                {children}
            </CCol>
        </CRow>
    </CModalFooter>

)