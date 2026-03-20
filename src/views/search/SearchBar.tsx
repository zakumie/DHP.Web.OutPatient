import { cilSearch, cilHamburgerMenu } from "@coreui/icons";
import { CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CSmartTable } from "@coreui/react-pro";
import CIcon from "@coreui/icons-react";
import { CButton, CButtonToolbar, CCol, CForm, CFormInput, CFormLabel, CModalBody, CRow, CDatePicker, CModalFooter } from "@coreui/react-pro";
import { ClickAwayListener, Box, SxProps, Chip, Avatar} from "@mui/material";
import { t } from "i18next";
import { useRef, FormEvent, useEffect } from "react";
import PersonService, { PatientRequest, PersonSearchResult, SearchError } from '../../services/PersonService';
import { useSelector } from "react-redux";
import { RootState } from "../../reducers";
import { RedirectToPatient } from '../../helpers/MenuHelper';
import { HasUserPermission, toUTCMidnight } from "../../helpers/GlobalHelper";
import configData from '../../config.json';
import ErrorAlertsContainer from "../../components/containers/ErrorAlertsContainer";
import { KeyValuePair, User } from "../../services/AdministrationService";
import moment from "moment";
import { useMultiState } from "../../hooks/useMultiState";
import SearchIcon from '@mui/icons-material/Search';
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";

export default function SearchBar() {
    const globalInfo = useGlobalContext();
    const initialSearchBarState = {
        open: false,
        openResult: false,
        firstName: "",
        lastName: "",
        dateOfBirth: null as Date | null,
        dateOfAdmission: null as Date | null,
        person: [] as PersonSearchResult[],
        errors: [] as SearchError[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialSearchBarState)

    const personService = new PersonService();
    const inputRef = useRef<any>(null)
    const submitButton = useRef(null);   
    const user: User = useSelector((state: RootState) => state.auth.user);
    const sideBarReduced = useSelector((state: RootState) => state.auth.sideBarReduced);
    const claims = user.claims;
    const dateFormat = claims.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const searchImg = require(`../../assets/images/menu-icons/search.png`)

    useEffect(() => {
        if (componentState.open) {
            inputRef.current?.focus()
        }
    }, [componentState.open])

    const columns = [
        { key: 'quickaccess', label: t('search.labels.quickaccess') },
        { key: 'name', label: t('search.labels.name') },
        { key: 'dob', label: t('search.labels.dob') },
        { key: 'sex', label: t('search.labels.sex') },
        { key: 'facility', label: t('search.labels.facility') },
        { key: 'recentadmission', label: t('search.labels.recentadmission') },
        { key: 'recentdischarge', label: t('search.labels.dischargedate') }
    ]

    const scopedColumns = {
        quickaccess: (item: PersonSearchResult) => {return <td>{QuickAccess(item)}</td>},
        name: (item: PersonSearchResult) => { return <td style={{ cursor: 'pointer', color: "rgb(15, 139, 173)" }} onClick={() => {Clear(); RedirectToPatient(item.id, item.organizationpair, item.firstname, item.lastname, claims, globalInfo, "chart", "patient/Chart", "PatientChart")}}>{(item.firstname) + " " + (item.middlename || " ") + " " + (item.lastname || " ")}</td> },
        dob: (item: PersonSearchResult) => { return <td>{moment.utc(item.dob).format(dateFormat)}</td> },
        sex: (item: PersonSearchResult) => { return <td>{(item.admingender)}</td> },
        facility: (item: PersonSearchResult) => { return <td>{(item.organizationpair?.value)}</td> },
        recentadmission: (item: PersonSearchResult) => { return <td>{(item.recentadmitdate === null ? "" : moment.utc(item.recentadmitdate).local().format(dateFormat))}</td> },
        recentdischarge: (item: PersonSearchResult) => { return <td>{(item.recentdischargedate === null ? "" : moment.utc(item.recentdischargedate).local().format(dateFormat))}</td> }
    };

    const QuickAccess = (person: PersonSearchResult) => {
        return (
            <>
                <CDropdown>
                    <CDropdownToggle className="hamburger-toggle" color="primary">
                        <CIcon icon={cilHamburgerMenu} />
                    </CDropdownToggle>
                    <CDropdownMenu>
                        {
                            HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) ?
                            <CDropdownItem href="#" onClick={() => {Clear(); RedirectToPatient(person.id, person.organizationpair, person.firstname, person.lastname, claims, globalInfo, "chart", "patient/Chart", "PatientChart")}}>
                                {t('search.texts.patientchart')}
                            </CDropdownItem> :
                            null 
                        }
                    {(HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)) ?
                        <CDropdownItem href="#" onClick={() => {Clear(); RedirectToPatient(person.id, person.organizationpair, person.firstname, person.lastname, claims, globalInfo, "patient", "Physician/PatientProfile", "PatientDetail")}}>{t('search.texts.patientdetails')}</CDropdownItem> : null}
                    {HasUserPermission(configData.PERMISSIONS.VIEW_ENCOUNTER, globalInfo?.Permissions) ?
                        <CDropdownItem href="#" onClick={() => {Clear(); RedirectToPatient(person.id, person.organizationpair, person.firstname, person.lastname, claims, globalInfo, "encounters", "patient/Encounters", "PatientEncounter",person);}}>{t('search.texts.encounter')}</CDropdownItem> : null}
                    </CDropdownMenu>
                </CDropdown>
            </>
        )
    }

    const Clear = () => {
        handleMultipleChange({
            firstName: "",
            lastName: "",
            dateOfBirth: null,
            dateOfAdmission: null,
            errors: [],
            open: false,
            openResult: false
        })
    }
    
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(false, "open");
        const form = event.currentTarget;
        event.preventDefault();
        event.stopPropagation();
        if (componentState.firstName.length === 0 && componentState.lastName.length === 0 && componentState.dateOfBirth === null && componentState.dateOfAdmission === null) {
            handleMultipleChange({
                open: true,
                errors: [{ code: "SearchCriteriaMissing", description: t("search.texts.searchcriteriarequired") }]
            })
            return false;
        }
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const patientReq: PatientRequest = {
                firstname: componentState.firstName,
                lastname: componentState.lastName,
                dob: componentState.dateOfBirth && toUTCMidnight(componentState.dateOfBirth),
                admissiondate: componentState.dateOfAdmission
            }
            const patients: PersonSearchResult[] = await personService.SearchPatients(patientReq);
            handleMultipleChange({
                person: patients,
                openResult: true,
                errors: []
            })
        }
    };

    const handleClick = () => {
        handleMultipleChange({
            errors: [],
            open: !componentState.open,
            openResult: false
        })
    };

    const handleDelete = (callback: () => void) => {
        callback()
        handleMultipleChange({
            openResult: false,
            open: true
        })
    }

    type T = typeof componentState
    type K = keyof T
    const handleInput = (property: K, value: T[K]) => {
        handleMultipleChange({
            [property]: value,
            errors: []
        })
    }

    const styles: SxProps = {
        position: 'absolute',        
        zIndex: 3,
        width: '500px',
        border: '1px solid #bdc2ca',
        borderRadius:'5px',
        p: 1,
        bgcolor: 'background.paper',
        boxShadow: "2px 5px 5px #808080"
    };

    const resultStyles: SxProps = {
        position: 'absolute',
        zIndex: 3,
        width: 1200,
        border: '1px solid #bdc2ca',
        borderRadius:'5px',
        p: 1,
        bgcolor: 'background.paper',
        boxShadow: "2px 5px 5px #808080"
    };

    return <ClickAwayListener onClickAway={Clear}>
        <Box data-test-id="patient-search-bar" className={`${(sideBarReduced) ? 'search-menu-item folded' : 'search-menu-item expanded'}`} style={{ backgroundColor: '#051923' }}>
            <CButtonToolbar onClick={handleClick} role="group" className={"float-menu-icon-container search-button-icon"}>
                <img src={searchImg} className="menu-icon"/>
                <span className="menu-icon-feature-name">{t("search.texts.searchtext")}</span>
            </CButtonToolbar>
            {componentState.open ? (
                <Box sx={styles} className="search-box">                    
                    <CForm className="row g-3" onSubmit={handleSubmit}>
                        <CModalBody className="form-body">                            
                            <CRow className="mb-3">
                                <CFormLabel htmlFor="inputLastName" className="col-sm-4 col-form-label">{t('search.labels.lastname')}</CFormLabel>
                                <CCol>
                                    <CFormInput ref={inputRef} className="app-form-input" type="text" id="inputLastName" value={componentState.lastName} onChange={event => handleInput("lastName", event.target.value)}/>
                                </CCol>
                            </CRow>
                            <CRow className="mb-3">
                                <CFormLabel htmlFor="inputFirstName" className="col-sm-4 col-form-label">{t('search.labels.firstname')}</CFormLabel>
                                <CCol>
                                    <CFormInput className="app-form-input" type="text" id="inputFirstName" value={componentState.firstName} onChange={event => handleInput("firstName", event.target.value)}/>
                                </CCol>
                            </CRow>
                            <CRow className="mb-3">
                                <CFormLabel htmlFor="inputDOB" className="col-sm-4 col-form-label">{t('search.labels.dob')}</CFormLabel>
                                <CCol>
                                    <div className='custom-date-picker'>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                            <DatePicker
                                                value={componentState.dateOfBirth}
                                                onChange={newValue => handleInput("dateOfBirth", newValue)}
                                                renderInput={(params) => <TextField {...params} />}
                                            />
                                        </LocalizationProvider>
                                    </div>
                                </CCol>
                            </CRow>
                            <CRow className="mb-3">
                                <CFormLabel htmlFor="inputAdmissionDate" className="col-sm-4 col-form-label">{t('search.labels.admissiondate')}</CFormLabel>
                                <CCol>
                                    <div className='custom-date-picker'>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                            <DatePicker
                                                value={componentState.dateOfAdmission}
                                                onChange={newValue => handleInput("dateOfAdmission", newValue)}
                                                renderInput={(params) => <TextField {...params} />}
                                            />
                                        </LocalizationProvider>
                                    </div>
                                </CCol>
                            </CRow>

                            <ErrorAlertsContainer errors={componentState.errors} />
                            <CRow className="mb-3">
                               <span>
                                    { (componentState.firstName.length > 0)
                                    ?    <Chip avatar={<Avatar>FN</Avatar>} label={componentState.firstName} variant="outlined" onDelete={() => handleDelete(() => handleIndividualChange("", "firstName"))} />    
                                    : null 
                                    }    
                                    { (componentState.lastName.length > 0)
                                    ?    <Chip avatar={<Avatar>LN</Avatar>} label={componentState.lastName} variant="outlined" onDelete={() => handleDelete(() => handleIndividualChange("", "lastName"))} />    
                                    : null 
                                    } 
                                    { (componentState.dateOfBirth !== null)
                                    ?    <Chip avatar={<Avatar>DoB</Avatar>} label={componentState.dateOfBirth.toLocaleDateString("en-US")} variant="outlined" onDelete={() => handleDelete(() => handleIndividualChange(null, "dateOfBirth"))} />    
                                    : null 
                                    }
                                    { (componentState.dateOfAdmission !== null)
                                    ?    <Chip avatar={<Avatar>DoA</Avatar>} label={componentState.dateOfAdmission.toLocaleDateString("en-US")} variant="outlined" onDelete={() => handleDelete(() => handleIndividualChange(null, "dateOfAdmission"))}/>
                                    : null 
                                    }               
                                
                                </span>
                            </CRow>
                            <CModalFooter> 
                                <CButton ref={submitButton} color="primary" className="btn-main" type="submit"><SearchIcon style={{color: 'inherit', fontSize: 'inherit'}} /> {t('search.buttons.text.search')}</CButton>
                            </CModalFooter>
                        </CModalBody>
                    </CForm>
                </Box>
            ) : null}
            {componentState.openResult ? (
                <Box sx={resultStyles} className="search-box">
                    <span>
                       <div className="modal-header mx-auto">
                           <h5 className="modal-title">{t('search.texts.searchresults')}</h5>
                           <button className="btn btn-close" onClick={Clear} aria-label="Close"></button>
                        </div>
                        <div className="table-patients-search sticky-header" style={{height:400}}>
                            <CSmartTable
                                columns={columns}
                                items={componentState.person}                        
                                itemsPerPageLabel={t('global.grids.footer.itemsperpage')}
                                itemsPerPageSelect
                                itemsPerPage={5} 
                                pagination
                                scopedColumns={scopedColumns}
                                noItemsLabel={ t('search.texts.noitemfound') }
                                tableProps={{
                                    hover: true,
                                    striped: true,
                                    responsive: true
                                }}
                                tableHeadProps={{ className: 'z-index-2'}}  
                            />
                        </div>
                    </span>
                </Box>
            ) : null}
        </Box>
    </ClickAwayListener>
}