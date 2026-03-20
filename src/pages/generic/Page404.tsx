import { useContext } from 'react'
import {
  CCol,
  CContainer,
  CRow,
  CSpinner,
} from '@coreui/react-pro'
import { useTranslation } from 'react-i18next';
import { GlobalContext } from '../../contexts/GlobalContext';

const Page404 = () => {
  
  const globalInfo = useContext(GlobalContext);
  const { t } = useTranslation();
  return (
    (globalInfo && globalInfo.MenuStructure) ?
    <div className="bg-light min-vh-100-calc d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={6}>
            <div className="clearfix">
              <h1 className="float-start display-3 me-4">{t('genericpages.page404.pagename')}</h1>
              <h4 className="pt-3">{t('genericpages.page404.primarytext')}</h4>
              <p className="text-medium-emphasis float-start">
                {t('genericpages.page404.secondarytext')}
              </p>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div> : <CSpinner color="primary" variant="grow"/>
  )
}

export default Page404
