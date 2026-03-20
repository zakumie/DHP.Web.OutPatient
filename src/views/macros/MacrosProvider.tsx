import { useCallback, useEffect } from 'react';
import { t } from 'i18next';
import { CCard, CCardBody, CRow, CCol } from '@coreui/react-pro';

import {  TMacroLevel } from '../../services/UserService';

import CreateMacro from './CreateMacro';
import MacrosGrid from './MacrosGrid';
import MacrosSharedGrid from './MacrosSharedGrid';
import MacrosHeadline from './components/macrosHeadline/MacrosHeadline';

import { HasUserPermission } from "../../helpers/GlobalHelper";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { useMacros } from './hooks/useMacros';

import configData from '../../config.json';

import { MacrosCollapse } from './components/macrosCollapse/MacrosCollapse';

const macroLevel:TMacroLevel = 'PROVIDER';

function Macros() {  
    // permissions
    const globalInfo = useGlobalContext();
    const canCreateMacro = HasUserPermission(configData.PERMISSIONS.CREATE_MACRO,globalInfo?.Permissions)
    const canViewMacros = HasUserPermission(configData.PERMISSIONS.VIEW_MACRO,globalInfo?.Permissions);

    const {
      fetchProductMacros,
      fetchSelfMacros,
      fetchSharedMacros,
      productMacros,
      selfMacros,
      sharedMacros,
      isLoading
    } = useMacros()

    const fetchMacros = useCallback(async():Promise<void> => {
      fetchProductMacros();
      fetchSelfMacros();
      fetchSharedMacros();
    },[fetchProductMacros, fetchSelfMacros, fetchSharedMacros])

    useEffect(() => {
      fetchMacros();
    },[fetchMacros]);

    return (
        <CCard className="min-vh-100-calc">
          <CCardBody>
            <CRow>
              <CCol md={6}>
                <MacrosCollapse
                  expanded
                  headline={
                    <MacrosHeadline title={t('macro.titles.mymacros')}>
                      {canCreateMacro && (
                        <CreateMacro
                          fetchMacros={fetchSelfMacros}
                          level={macroLevel}
                        />
                      )}
                    </MacrosHeadline>
                  }
                >
                  {canViewMacros && (
                    <MacrosGrid
                      macros={selfMacros}
                      isLoading={isLoading}
                      fetchMacros={fetchMacros}
                      level={macroLevel}
                    />
                  )}
                </MacrosCollapse>
                <MacrosCollapse expanded headline={<MacrosHeadline title={t('macro.titles.productmacros')}/>}>
                  {canViewMacros && (
                    <MacrosGrid
                      macros={productMacros}
                      isLoading={isLoading}
                      level={macroLevel}
                      noActions
                    />
                  )}
                </MacrosCollapse>
              </CCol>
              <CCol md={6}>
                <MacrosCollapse
                  expanded
                  headline={<MacrosHeadline title={t('macro.titles.sharedmacros')}/>}
                >
                  {canViewMacros && (
                    <MacrosSharedGrid
                      macros={sharedMacros}
                      isLoading={isLoading}
                      fetchMacros={fetchSelfMacros}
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