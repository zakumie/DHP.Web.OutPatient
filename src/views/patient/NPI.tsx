import { CCol, CButton, CModal, CModalBody, CRow } from "@coreui/react-pro";
import { useState } from "react";
import PersonService from "../../services/PersonService";
import { Reference } from "../../services/ReferenceService";
import FormControl from "../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../components/form/SelectControl";
import configData from '../../config.json';
import { getReferencesSelectOptionByType, HasUserPermission}  from '../../helpers/GlobalHelper'
import Grid from "../../components/grid/Grid";
import { t } from "i18next";
import CIcon from "@coreui/icons-react";

import { cilSearch } from '@coreui/icons';
import { useMultiState } from "../../hooks/useMultiState";
import { ModalHeader } from "../../components/modals/ModalHeader";
import { useGlobalContext } from "../../hooks/useCustomContexts";

function NPI(props: { pcpnpiState: any, pcpnameState: any, pcpphonenumberState: any, states: Reference[] }) {
    const globalInfo = useGlobalContext();
    const [pcpnpi, setPcpnpi] = props.pcpnpiState
    const [pcpname, setPcpname] = props.pcpnameState
    const [pcpphonenumber, setPcpphonenumber] = props.pcpphonenumberState
    const [npi, setNpi] = useState<any>({});

    const initialNPIState = {
        state: "",
        states: getReferencesSelectOptionByType(props.states, configData.REFERENCE_TYPES.STATES) as SelectOption[],
        lastName: "",
        firstName: "",
        visible: false
    }
    const { componentState, handleIndividualChange } = useMultiState(initialNPIState)

    const npiColumns = [
        {
            key: 'NpiNumber',
            label: t('patient.npi.grid.npi')
        },
        {
            key: 'Name',
            label: t('patient.npi.grid.name')
        },
        {
            key: 'NpiType',
            label: t('patient.npi.grid.npiType')
        },
        {
            key: 'Address',
            label: t('patient.npi.grid.primaryPracticeAddress')
        },
        {
            key: 'Phone',
            label: t('patient.npi.grid.phone')
        },
        {
            key: 'PrimaryTaxonomy',
            label: t('patient.npi.grid.primaryTaxonomy')
        },
        {
            key: 'show_details',
            label: "",
            filter: false,
            sorter: false,
        },
    ];

    const scopedColumns = {
        show_details: (item: any) => {
            return (
                <td className="py-2 table-item-action">                  
                    <CButton
                        className="app-edit-btn"
                        color="primary"
                        variant="outline"
                        shape="square"
                        size="sm"
                        onClick={() => {
                            selectNPI(item)
                        }}
                    >
                        {t('patient.npi.grid.select')}
                    </CButton> 
                </td>
            )
        },
        NpiNumber: (item: any) => {
            return (
                <td className="py-2">
                    {item.number}
                </td>
            )
        },
        Name: (item: any) => {
            return (
                <td className="py-2">
                    {`${item.basic.first_name} ${item.basic.last_name}`}
                </td>
            )
        },
        NpiType: (item: any) => {
            return (
                <td className="py-2">
                    {item.enumeration_type}
                </td>
            )
        },
        Address: (item: any) => {
            return (
                <td className="py-2 npi-address">
                    {item.addresses[0].address_1}, {item.addresses[0].city}, {item.addresses[0].state}, {item.addresses[0].postal_code}
                </td>
            )
        },
        Phone: (item: any) => {
            return (
                <td className="py-2">
                    {item.addresses[0].telephone_number}
                </td>
            )
        },
        PrimaryTaxonomy: (item: any) => {
            return (
                <td className="py-2">
                    {item.taxonomies[0].desc}
                </td>
            )
        }
    };

    const personService = new PersonService();

    const npiLookup = () => {
        setNpi(pcpnpi)
        handleIndividualChange(true, "visible")
    }

    const searchNPI = () => {
        personService.getNpiLookup(pcpnpi, componentState.firstName, componentState.lastName, componentState.state).then((response) => {
            var jsonObj = JSON.parse(response.data)
            var newItem = { ...npi }
            newItem.results = jsonObj.results;
            setNpi(newItem);
        })
    }


    const selectNPI = (item: any) => {
        setPcpnpi(item.number.toString())
        setPcpname(`${item.basic.first_name} ${item.basic.last_name}`)
        setPcpphonenumber(item.addresses[0].telephone_number)
        handleIndividualChange(false, "visible")
    }
    
    return <>
        <CCol md={1} className="primary-care-provider-underline">
            <div className="example"><ul className="nav nav-underline" role="navigation"></ul></div>
        </CCol>
        <CCol md={2} className='d-flex align-items-center justify-content-center'>
            {t('patient.npi.primaryCareProvider')}
        </CCol>
        <CCol md={9} className="primary-care-provider-underline">
            <div className="example"><ul className="nav nav-underline" role="navigation"></ul></div>
        </CCol>
        <CCol md={1}>
            <CButton className="w-100 d-flex align-items-center justify-content-evenly btn-warning pop-lookup npi-lookup" type="button" disabled={!HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)} onClick={npiLookup}>{t('patient.npi.pcpLookup')}<CIcon icon={cilSearch}/></CButton>
        </CCol>
        <CCol md={3}>
            <FormControl inputClassName="patient-detail-form-input" readOnly inputId="npi" inputRequired={false} inputLabel={t('patient.npi.grid.npi')} defaultValue={pcpnpi} onChangeEvent={(e) => setPcpnpi(e.target.value)}/>
        </CCol>
        <CCol md={4}>
            <FormControl inputClassName="patient-detail-form-input" readOnly inputId="pcpName" inputRequired={false} inputLabel={t('patient.npi.grid.name')} defaultValue={pcpname} onChangeEvent={(e) => setPcpname(e.target.value)}/>
        </CCol>
        <CCol md={4}>
            <FormControl inputClassName="patient-detail-form-input" readOnly inputId="pcpPhoneNumber" inputRequired={false} inputLabel={t('patient.npi.grid.phone')} defaultValue={pcpphonenumber} onChangeEvent={(e) => setPcpphonenumber(e.target.value)}/>
        </CCol>
        <CModal size="xl" backdrop="static" visible={componentState.visible} onClose={() => handleIndividualChange(false, "visible")}>
            <ModalHeader titleCode="patient.npi.primaryCareProvider"/>
            <CModalBody className="form-body">
                <CRow className="mb-3">
                    <CCol md={3}>                        
                        <FormControl inputClassName="app-form-input" inputId="npinumber" inputRequired={false} inputLabel={t('patient.npi.grid.npi')} defaultValue={pcpnpi} onChangeEvent={e => setPcpnpi(e.target.value)}/>
                    </CCol>
                    <CCol md={3}>                        
                        <FormControl inputClassName="app-form-input" inputId="firstName" inputRequired={false} inputLabel={t('patient.npi.firstName')} defaultValue={npi.firstname} onChangeEvent={e => handleIndividualChange(e.target.value, "firstName")}/>
                    </CCol>
                    <CCol md={3}>
                        <FormControl inputClassName="app-form-input" inputId="lastname" inputRequired={false} inputLabel={t('patient.npi.lastName')} defaultValue={npi.lastname} onChangeEvent={e => handleIndividualChange(e.target.value, "lastName")}/>
                    </CCol>
                    <CCol md={3}>
                        <SelectControl inputClassName="app-form-input"  inputId="state" options={componentState.states} inputRequired={false} inputLabel={t('patient.npi.state')} defaultValue={npi.state} onChangeEvent={e => handleIndividualChange(e.target.value, "state")}/>
                    </CCol>
                    <CCol xs={12} className="search-pcp">
                        <CButton className="btn-main float-right" type="button" onClick={searchNPI}>{t('global.buttons.text.search')}</CButton>
                    </CCol>
                </CRow>
                <Grid inputClassName="table-npi sticky-header" allowFilter={false} sortingColumn="Name" sortingDirection="desc" loading={false} columns={npiColumns} scopedColumns={scopedColumns} items={npi.results} />                
            </CModalBody>
        </CModal>
    </>
}

export default NPI;