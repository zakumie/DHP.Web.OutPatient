import { useEffect } from 'react';
import { t } from 'i18next';
import { CCard, CCardBody, CRow, CCol } from '@coreui/react-pro';

import { TMacroLevel } from '../../services/UserService';

import CreateMacro from './CreateMacro';
import MacrosGrid from './MacrosGrid';
import MacrosHeadline from './components/macrosHeadline/MacrosHeadline';

import { HasUserPermission } from "../../helpers/GlobalHelper";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { useMacros } from './hooks/useMacros';

import configData from '../../config.json';
import { MacrosCollapse } from './components/macrosCollapse/MacrosCollapse';

const macroLevel:TMacroLevel = 'PRODUCT';

function Macros() {
    // permissions
    const globalInfo = useGlobalContext();
    const canCreateMacro = HasUserPermission(configData.PERMISSIONS.CREATE_MACRO,globalInfo?.Permissions);
    const canViewMacros = HasUserPermission(configData.PERMISSIONS.VIEW_MACRO,globalInfo?.Permissions);

    const {fetchProductMacros, productMacros, isLoading} = useMacros()

    useEffect(() => {
      if(canViewMacros) fetchProductMacros();
    },[canViewMacros, fetchProductMacros])

    return (
        <CCard className="min-vh-100-calc">
          <CCardBody>
            <CRow>
              <CCol md={6}>
                <MacrosCollapse
                  expanded
                  headline={
                    <MacrosHeadline title={t('macro.titles.productmacros')}>
                      {canCreateMacro && (
                        <CreateMacro
                          fetchMacros={fetchProductMacros}
                          level={macroLevel}
                        />
                      )}
                    </MacrosHeadline>
                  }
                >
                  {canViewMacros && (
                    <MacrosGrid
                      macros={productMacros}
                      isLoading={isLoading}
                      fetchMacros={fetchProductMacros}
                      level={macroLevel}
                    />
                  )}
                </MacrosCollapse>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>
    );
}

export default Macros;