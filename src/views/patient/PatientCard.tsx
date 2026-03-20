import { CCard, CCardBody, CCardHeader, CCol } from "@coreui/react-pro"
import { ReactElement, ReactNode } from "react"

// Typescript interface for Patient Card props
interface PatientCardProps {
    color: string
    title: string
    children: ReactNode
    textColor?: string
    hamburgerBar?: ReactElement,
    borderColor?: string,
    titleColor?: string
}

// Helper component for rendering the cards displayed on the top of the Patient Page.
export const PatientCard = ({color, title, children, textColor, hamburgerBar,borderColor, titleColor}: PatientCardProps) => (
    <CCol>
        <CCard textColor={textColor} className="h-100" style={{ backgroundColor: color, boxShadow: 'none' , border: borderColor ? `1px solid ${borderColor}` : 'none' }}>
            {
                hamburgerBar ? 
                <CCardHeader className="text-center d-flex" style={{fontSize: '1.2rem' , borderColor: borderColor ? `${borderColor}` : 'inherit'}}>
                    <CCol xs={11} className="d-flex align-items-center justify-content-center" style={{width: '87.5%', color: `${titleColor??'inherit'}`}}>
                        {title}
                    </CCol>
                    <CCol xs={1} style={{width: '12.5%'}}>
                        {hamburgerBar}
                    </CCol>                
                </CCardHeader> :
                <CCardHeader className="text-center" style={{fontSize: '1.2rem'}}>
                    {title}
                </CCardHeader>
            }
            <CCardBody style={{ paddingBottom: '0.125rem' }}>
                {children}
            </CCardBody>
        </CCard>
    </CCol>
)