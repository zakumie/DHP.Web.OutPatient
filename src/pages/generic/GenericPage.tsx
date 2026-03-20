import { CCard, CCardBody, CCol, CContainer, CRow } from '@coreui/react-pro'
import { t } from 'i18next';

interface GenericPageProps {
    name: string
    reducedPageHeight?: boolean
}

function GenericPage({ name, reducedPageHeight }: GenericPageProps) {
    const cardClassName = "d-flex flex-row align-items-center " + ((reducedPageHeight) ? "min-vh-40" : "min-vh-100-calc");
    return (
        <CCard className={cardClassName}>
            <CCardBody>
                <CContainer>
                    <CRow className="justify-content-center">
                        <CCol md={6}>
                            <div className="clearfix">
                                <h1 className="float-start display-3 me-4">{name}</h1>
                                <br/>
                                <h4>{t('genericpages.primarytext')}</h4>
                                <p className="text-medium-emphasis float-start">
                                    {t('genericpages.secondarytext')}
                                </p>
                            </div>
                        </CCol>
                    </CRow>
                </CContainer>            
            </CCardBody>
        </CCard>
    )
}

export default GenericPage