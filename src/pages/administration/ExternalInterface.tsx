import { useState, useEffect, Fragment, useMemo } from "react";
import { CRow, CCol, CCardBody, CCard, CLoadingButton, CFormSelect } from "@coreui/react-pro";
import { t } from 'i18next';

import PersonService, { ExternalPatient, ImportResult } from "../../services/PersonService";
import { SuccessModal } from "../../components/modals/SuccessModal";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import configData from "../../config.json";
import Grid from "../../components/grid/Grid";
import { PATIENT_IMPORTCLINICALDATA, PATIENT_UPDATELOCATION, PATIENT_IMPORTSINGLE } from "../../constants/globalConstants";

const ExternalInterface = () => {
    const [exteralPatient, setExternalPatient] = useState<ExternalPatient[]>([]);
    const [orgId, setOrgId] = useState(sessionStorage.getItem("sorgid") ?? "");
    const [isLoading, setLoading] = useState(false);
    const [importIndex, setImportIndex] = useState(-1);
    const [importType, setImportType] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [accessTokenVisible, setAccessTokenVisible] = useState(false);
    const [importResult, setImportResult] = useState<ImportResult>();

    const globalInfo = useGlobalContext();
    const importExternalPatient = useMemo(() => HasUserPermission(configData.PERMISSIONS.IMPORT_EXTERNAL_PATIENT, globalInfo?.Permissions), [globalInfo?.Permissions]);

    const columnFilter = (values: string[], onChange: (item: any) => void) => {
        const unique = ["Select...", ...Array.from(new Set(values)).sort()];        
        return (
            <CFormSelect
                size="sm"
                onChange={(selected) => {
                    onChange((item: string | boolean) => {
                        return selected.target.value === "Select..." ? true : selected.target.value === item.toString();
                    })
                }}
                options={unique.map((element) => ({value: element, label: element.toString()}))}
            />
        )
    }

    const tableColumns = [
        { key: 'patientId', label: t('externalinterface.table.id'), _style: { width: "10%" } },
        { key: 'lastname', label: t('externalinterface.table.lastname'), _style: { width: "10%" } },
        { key: 'firstname', label: t('externalinterface.table.firstname'), _style: { width: "10%" } },
        { 
            key: 'gender', 
            label: t('externalinterface.table.gender'), 
            _style: { width: "6%" },
            filter: columnFilter
        },
        { key: 'dob', label: t('externalinterface.table.dob'), _style: { width: "6%" } },
        { key: 'orgUuid', label: t('externalinterface.table.orgid'), _style: { width: "15%" } },
        { key: 'facId', label: t('externalinterface.table.facilityid'), _style: { width: "6%" } },
        { 
            key: 'imported', 
            label: t('externalinterface.table.imported'), 
            _style: { width: "6%" },
            filter: columnFilter
        },
        { key: 'button', label: "", filter: false, sorter: false, _style: { width: '30%'} }
    ]  

    useEffect(() => {
        window.addEventListener('storage', handleStorageOrgId)
        return () => {
          window.removeEventListener('storage', handleStorageOrgId)
        }
    }, [])    

    const handleStorageOrgId = () => {
        const orgId = sessionStorage.getItem("sorgid")
        if (orgId) {
            setOrgId(orgId)
        }
    }

    const handleImport = async (element: ExternalPatient, index: number, type: string) => {
        setImportIndex(index);
        setImportType(type);

        const personService = new PersonService();
        const result = await personService.postPatientImport(
            type,
            element.patientId,
            element.dataSource,
            element.facId,
            element.orgUuid
        );
        setImportResult(result);
        setShowModal(true);
        setImportIndex(-1);
        setImportType("");
    }
    
    const fetchData = async () => {
        setLoading(true);
        const personService = new PersonService();
        const patients = await personService.getExternalPatientsByFacility(orgId);
        patients.sort((a, b) => a.imported > b.imported ? 1 : (a.imported < b.imported ? -1 : (a.lastname > b.lastname ? 1 : -1)))
        setExternalPatient(patients);
    }

    const getImportButton = (item: ExternalPatient, index: number) => {
        return (
            importExternalPatient ?
            <div style={{display: "flex"}}>
                <CLoadingButton
                    style={{ width: "30%", backgroundColor: "#1390b9", color: "white", margin: "5px 10px"}} 
                    disabled={importIndex === index && importType === PATIENT_IMPORTSINGLE}
                    loading={importIndex === index && importType === PATIENT_IMPORTSINGLE}
                    onClick={() => handleImport(item, index, PATIENT_IMPORTSINGLE)}
                >
                    {t("externalinterface.labels.importbutton")}
                </CLoadingButton>
                <CLoadingButton
                    style={{ width: "30%", backgroundColor: "#1390b9", color: "white", margin: "5px 10px"}} 
                    disabled={importIndex === index && importType === PATIENT_UPDATELOCATION}
                    loading={importIndex === index && importType === PATIENT_UPDATELOCATION}
                    onClick={() => handleImport(item, index, PATIENT_UPDATELOCATION)}
                >
                    {t("externalinterface.labels.importroombutton")}
                </CLoadingButton>
                <CLoadingButton
                    style={{ width: "30%", backgroundColor: "#1390b9", color: "white", margin: "5px 10px"}} 
                    disabled={importIndex === index && importType === PATIENT_IMPORTCLINICALDATA}
                    loading={importIndex === index && importType === PATIENT_IMPORTCLINICALDATA}
                    onClick={() => handleImport(item, index, PATIENT_IMPORTCLINICALDATA)}
                >
                    {t("externalinterface.labels.importclinicalbutton")}
                </CLoadingButton>
            </div>
            : <></>
        )
    }

    const scopedColumns = {
        button: (item: ExternalPatient, index: number) => { return getImportButton(item, index); }
    }

    return (
        <Fragment>
            <CCard className="min-vh-100-calc tab-container-height">
                <CCardBody>
                    <CRow className="mb-2">
                        <CCol md={2} className="tab-title">
                            <h5>External Patient Interface</h5>
                        </CCol>
                        <CCol md={10} style={{ display: "flex", alignItems: "center" }}>
                            <div className="ms-auto">
                                <CLoadingButton
                                    color="primary"
                                    className="me-2"
                                    style={{ width: "200px", height: "30px" }}
                                    onClick={() => setAccessTokenVisible(true)}
                                >
                                    {t("pcc.buttons.getAccessTokens")}
                                </CLoadingButton>
                                <CLoadingButton
                                    color="primary"
                                    style={{ width: "200px", height: "30px" }}
                                    disabled={isLoading}
                                    loading={isLoading}
                                    onClick={() => {
                                        fetchData().then(() => setLoading(false))
                                            .catch(() => setLoading(false));
                                    }}
                                >
                                    {t("externalinterface.labels.reconcilepatients")}
                                </CLoadingButton>
                            </div>
                        </CCol>
                    </CRow>
                    <Grid
                        sortingColumn={t('externalinterface.table.imported')}
                        sortingDirection="asc" 
                        loading={isLoading} 
                        columns={tableColumns} 
                        scopedColumns={scopedColumns} 
                        items={exteralPatient}
                        inputClassName="table-external-interfaces sticky-header"
                    />
                </CCardBody>
            </CCard>
            <SuccessModal 
                title={t('externalinterface.labels.importmodalheader')}
                success={importResult?.success ?? false}
                message={importResult?.error_message ?? ""}
                onClose={() => setShowModal(false)}
                visible={showModal}
            />
            {/* <PCCAccessTokenModal
                visible={accessTokenVisible}
                onClose={() => setAccessTokenVisible(false)}
            /> */}
        </Fragment>
    )
}

export default ExternalInterface;