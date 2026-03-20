import { CButton, CCard, CCardBody, CCol, CForm, CFormCheck, CFormFeedback, CRow,CModal, CModalBody,CMultiSelect } from "@coreui/react-pro";
import Autocomplete from '@mui/material/Autocomplete';
import MultiRaceIcon from './../../assets/images/patient-icons/MultiRaceIcon.svg';
import { FormEvent, useEffect, useState } from "react";
import PersonService, { PersonModel } from "../../services/PersonService";
import ReferenceService, { Reference } from "../../services/ReferenceService";
import configData from '../../config.json';
import { HasUserPermission } from "../../helpers/GlobalHelper";
import moment from 'moment';
import NPI from "./NPI";
import { getReferencesByType, getReferencesSelectOptionByType, getReferenceTypeId } from "../../helpers/GlobalHelper";
import FormControl from "../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../components/form/SelectControl";

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';

import { t } from "i18next";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import { isValidSSN } from "../../helpers/PatientHelper";

import { ModalHeader } from "../../components/modals/ModalHeader";
import { ModalFooter } from "../../components/modals/ModalFooter";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

function Detail(props: { patient: any, references: Reference[], getPatientDetail: (id: string) => Promise<PersonModel>,admissionDate?: Date | undefined, orgId?: string }) {
    const globalInfo = useGlobalContext();
    const personService = new PersonService();
    const referenceService = new ReferenceService();
    const [patientModel, setPatientModel] = useState(props.patient);
    const [validated,setValidated] = useState(false)
    const [adminGenderTypes,setAdminGenderTypes] = useState<SelectOption[]>([]);
    const [prefixes,setPrefixes] = useState<SelectOption[]>([]);
    const [suffixes,setSuffixes] = useState<SelectOption[]>([]);
    const [genderAtBirths,setGenderAtBirths] = useState<SelectOption[]>([]);
    const [genderIdentities,setGenderIdentities] = useState<SelectOption[]>([]);
    const [sexualOrientations,setSexualOrientations] = useState<SelectOption[]>([]);
    const [races,setRaces] = useState<string[]>([]);
    const [race,setRace] = useState(props.patient?.race??"");
    const [ethnicities,setEthnicities] = useState<SelectOption[]>([]);
    const [maritalStatus,setMaritalStatus] = useState<SelectOption[]>([]);
    const [employmentStatus,setEmploymentStatus] = useState<SelectOption[]>([]);
    const [millitaryStatus,setMillitaryStatus] = useState<SelectOption[]>([]);
    const [languageProficiencies,setLanguageProficiencies] = useState<SelectOption[]>([]);
    const [languages,setLanguages] = useState<Reference[]>([]);
    const [preferredLanguage,setPreferredLanguage] = useState<Reference | null>(props.patient.languagepreferredrefid > 0 ?props.references.filter(c=>c.id === Number(props.patient.languagepreferredrefid))[0] : null);
    const [dobvalue, setDobValue] = useState<Date|null>(new Date());
    const [dodvalue, setDodValue] = useState<Date|null|undefined|string>(props.patient?.dod);
    const [datasource,setDataSource] = useState(props.patient?.datasource??"");
    const [billingFirstName,setBillingFirstName] = useState(props.patient?.billingFirstName??"");
    const [billingLastName,setBillingLastName] = useState(props.patient?.billingLastName??"");
    const [billingMiddleName,setBillingMiddleName] = useState(props.patient?.billingMiddleName??"");
    const [billingDob, setBillingDob] = useState<Date|null>(props.patient?.billingDob);
    const [mbi, setMbi] = useState(props.patient?.mbi??"");
    const [medicaidNumber, setMedicaidNumber] = useState(props.patient?.medicaidNumber??"");
    const [firstname,setFirstname] = useState(props.patient?.firstname??"")
    const [lastname,setLastname] = useState(props.patient?.lastname??"")
    const [middlename,setMiddlename] = useState(props.patient?.middlename??"")
    const [prefixrefid,setPrefixrefid] = useState(props.patient?.prefixrefid??"")
    const [suffixrefid,setSuffixrefid] = useState(props.patient?.suffixrefid??"")
    const [millitarystatusrefid,setMillitarystatusrefid] = useState(props.patient?.millitarystatusrefid??"")
    const [genderatbirthrefid,setGenderatbirthrefid] = useState(props.patient?.genderatbirthrefid??"")
    const [admingenderrefid,setAdmingenderrefid] = useState(props.patient?.admingenderrefid??"")
    const [genderidentityrefid,setGenderidentityrefid] = useState(props.patient?.genderidentityrefid??"")
    const [employmentstatusrefid,setEmploymentstatusrefid] = useState(props.patient?.employmentstatusrefid??"")
    const [maritalstatusrefid,setMaritalstatusrefid] = useState(props.patient?.maritalstatusrefid??"")
    const [languageproficiencyrefid,setLanguageproficiencyrefid] = useState(props.patient?.languageproficiencyrefid??"")
    const [sexualorientationrefid,setSexualorientationrefid] = useState(props.patient?.sexualorientationrefid??"")
    const [ethnicityrefid,setEthnicityrefid] = useState(props.patient?.ethnicityrefid??"")
    const [pcpnpi,setPcpnpi] = useState(props.patient?.pcpnpi??"")
    const [pcpname,setPcpname] = useState(props.patient?.pcpname??"")
    const [pcpphonenumber,setPcpphonenumber] = useState(props.patient?.pcpphonenumber??"")
    const [languageTranslator,setLanguageTranslator]= useState(props.patient?.languagetranslator)
    const [ssn,setSsn] =  useState("");
    const [preferredname,setPreferredname] =  useState(props.patient?.preferredname??"");
    const [previousname,setPreviousname] =  useState(props.patient?.previousname??"");
    const [mothermaidenname,setMothermaidenname] =  useState(props.patient?.mothermaidenname??"");
    const view = HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions);
    const edit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions);  
    const editBilling = HasUserPermission(configData.PERMISSIONS.UPDATE_INSURANCE, globalInfo?.Permissions);
    const globalContext = useGlobalContext();
    const [visibleRace,setVisibleRace] =  useState(false);
    const [raceOptions,setRaceOptions]= useState<Option[]>([]);
    const [selectedRaces,setSelectedRaces]= useState<string[]>([]);
    const [personRaces,setPersonRaces]= useState<string[]>(props.patient?.races??[]);
    const [minDateTimeOfDeath, setMinDateTimeOfDeath] = useState<Date | undefined>(undefined);
    // update patient model whenever getting the new pateint properties 
    useEffect(() => {
        setPatientModel(props.patient)
    },[props.patient])

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget   
        event.preventDefault()
        event.stopPropagation();
        if (form.checkValidity() && dobvalue != null && dodvalue !== "Invalid Date" && isValidSSN(patientModel.ssn)) {   
            let person = patientModel;
            person.datasource = datasource;
            person.billingFirstName = billingFirstName;
            person.billingLastName = billingLastName;
            person.billingMiddleName = billingMiddleName;
            person.firstname = firstname;
            person.lastname = lastname;
            person.middlename = middlename;
            person.preferredname = preferredname;
            person.previousname = previousname;
            person.mothermaidenname = mothermaidenname;
            person.dob = dobvalue
            person.ssn = patientModel.ssn === null || patientModel.ssn === "" ? null : patientModel.ssn
            person.suffixrefid = (suffixrefid === "") ? null : suffixrefid;
            person.prefixrefid = (prefixrefid === "") ? null : prefixrefid;
            person.millitarystatusrefid = (millitarystatusrefid === "") ? null : millitarystatusrefid;
            person.genderatbirthrefid = (genderatbirthrefid === "") ? null : genderatbirthrefid;
            person.admingenderrefid = (admingenderrefid === "") ? null : admingenderrefid;
            person.genderidentityrefid = (genderidentityrefid === "") ? null : genderidentityrefid;
            person.employmentstatusrefid = (employmentstatusrefid === "") ? null : employmentstatusrefid;
            person.languageproficiencyrefid = (languageproficiencyrefid === "") ? null : languageproficiencyrefid;
            person.sexualorientationrefid = (sexualorientationrefid === "") ? null : sexualorientationrefid;
            person.race = race;
            person.ethnicityrefid = (ethnicityrefid === "") ? null : ethnicityrefid;
            person.pcpnpi = pcpnpi;
            person.pcpname = pcpname;
            person.pcpphonenumber = pcpphonenumber;
            person.maritalstatusrefid = (maritalstatusrefid === "") ? null : maritalstatusrefid;
            person.languagetranslator = languageTranslator;
            person.languagePreferredRefId = preferredLanguage ? preferredLanguage.id : null;
            person.dod = dodvalue;
            person.mbi = mbi;
            person.medicaidNumber = medicaidNumber;
            person.billingDob = billingDob;
            personService.savePerson(person).then(() => {
                globalContext?.setSeverityType(Severity.Success)
                globalContext?.setNotificationMessage(t('patient.detail.savesuccess'))
                props.getPatientDetail(patientModel.id);                
            })
        } else {
            setValidated(true);
        }
    }     

    const updateSsn = (value: string) => {
        setSsn(value);
        patientModel.ssn = value.replaceAll("-","");
    }

    const showSsn = (show: boolean) => {
        if (show) {
            setSsn(patientModel.ssn);
        } else {
            const temp = patientModel.ssn != null && patientModel.ssn.replaceAll("_","") !== "" ? "00000" + patientModel.ssn.slice(patientModel.ssn.length - 4) :"";
            setSsn(temp);
        }        
    }

    useEffect(() => {
        setAdminGenderTypes(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.ADMINGENDERTYPE))
        setGenderIdentities(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.GENDERIDENTITY))
        setGenderAtBirths(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.ADMINGENDERTYPE))            
        setPrefixes(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.PREFIX))
        setSuffixes(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.SUFFIX))
        setSexualOrientations(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.SEXUALORIENTATION))        
        setEthnicities(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.ETHNICITY))
        setMaritalStatus(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.MARITALSTATUS))
        setEmploymentStatus(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.EMPLOYMENTSTATUS))
        setMillitaryStatus(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.MILLITARYSTATUS))
        setLanguageProficiencies(getReferencesSelectOptionByType(props.references,configData.REFERENCE_TYPES.LANGUAGEPROFICIENCY))
        setLanguages(getReferencesByType(props.references,configData.REFERENCE_TYPES.LANGUAGEPREFERRED))
        setDobValue(new Date(moment(patientModel.dob).format()));
        if (patientModel.billingDob) {
            setBillingDob(new Date(moment(patientModel.billingDob).format()))
        }
        if (patientModel.dod) {
            setDodValue(new Date(moment(patientModel.dod).format()))
        }
        showSsn(false);
        getRefRaces();
        // eslint-disable-next-line
    }, []); 

    useEffect(() => {
        if (props.admissionDate) {
            setMinDateTimeOfDeath(moment.utc(props.admissionDate).local().toDate());
        }
    },[props.admissionDate]);


    const getRefRaces = () => {
        referenceService.GetRefRaces().then((response:any) => {
            var vals=[];
            for(var i=0;i<response.length;i++){
                vals.push(response[i].conceptName);
            }
            setRaces(vals);
        })
    }

    const requiredMillitaryStatus = () => {
        const id = getReferenceTypeId(props.references,configData.REFERENCE_TYPES.EMPLOYMENTSTATUS_MILLITARYSTATUS,configData.REFERENCE_TYPES.EMPLOYMENTSTATUS);
        return Number(employmentstatusrefid) === id;
    }

    const showRaces = () => {
        const options: Option[] = [];
        races.forEach((race) => {
            options.push({ value: race, text: race, selected: personRaces.includes(race)});
        })
        setRaceOptions(options);
        setVisibleRace(true);
    }
    const onSelectRaceChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString());
        setSelectedRaces(selectedItems);
    };
    const updateRaces = () => {        
        personService.updatePatientRaces(patientModel.id,selectedRaces).then(() => {
            setPersonRaces(selectedRaces);      
            setVisibleRace(false);
        })        
    };

    return (
        <CCard className="mh30rem">
            <CCardBody className="app-card-body">        
                { 
                    (view || edit) &&
                    <CForm 
                        className="row g-3"
                        noValidate
                        validated={validated}
                        onSubmit={handleSubmit}
                    >                        
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={true} inputClassName="patient-detail-form-input" inputId="dataSource" inputRequired={false} inputLabel={t('patient.dataSource')} defaultValue={datasource === "Altea" ? "Aarista" : datasource} onChangeEvent={(e) =>setDataSource(e.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={!edit} inputClassName="patient-detail-form-input" inputId="firstName" inputRequired feedBackText={t('patient.detail.validation.firstNameRequired')} inputLabel={t('patient.detail.firstName')} defaultValue={firstname} onChangeEvent={event => setFirstname(event.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={!edit} inputClassName="patient-detail-form-input" inputId="lastName" inputRequired feedBackText={t('patient.detail.validation.lastNameRequired')} inputLabel={t('patient.detail.lastName')} defaultValue={lastname} onChangeEvent={event => setLastname(event.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={!edit} inputClassName="patient-detail-form-input" inputId="middleName" inputRequired={false} inputLabel={t('patient.detail.middleName')} defaultValue={middlename} onChangeEvent={(e) =>setMiddlename(e.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="prefix" options={prefixes} inputRequired={false} inputLabel={t('patient.detail.prefix')} defaultValue={prefixrefid} onChangeEvent={event => setPrefixrefid(event.target.value)}/>
                        </CCol>  
                        <CCol md={3}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="suffix" options={suffixes} inputRequired={false} inputLabel={t('patient.detail.suffix')} defaultValue={suffixrefid} onChangeEvent={event => setSuffixrefid(event.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker disabled={!edit}       
                                    disableFuture
                                    label={t('patient.detail.dateOfBirth')}
                                    value={dobvalue}
                                    onChange={(newValue) => {
                                        setDobValue(newValue);
                                    }}
                                    renderInput={(params) => <TextField required {...params}/>}
                                />
                                {
                                    validated && dobvalue == null &&
                                    <CFormFeedback invalid className="message-error">{t('patient.detail.validation.dateOfBirthRequired')}</CFormFeedback>
                                }
                            </LocalizationProvider>    
                        </CCol>
                        <CCol md={3}>
                            <FormControl maxLength={9} disabled={!edit} onMouseEnter={(e) => showSsn(true)} onMouseLeave={(e) => showSsn(false)} inputClassName="form-control patient-detail-form-input" inputId="ssn" inputRequired={false} feedBackText={t('patient.detail.validation.ssn')} inputLabel={t('patient.detail.ssn')} defaultValue={ssn} onChangeEvent={(e) =>updateSsn(e.target.value)} mask="999-99-9999" pattern="[0-9]{3}-[0-9]{2}-[0-9]{4}$"/>
                        </CCol>
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={!editBilling} inputClassName="form-control patient-detail-form-input border-blue" inputId="billingFirstName" inputRequired={true} feedBackText={t('patient.detail.validation.billingFirstName')} inputLabel={t('patient.detail.billingFirstName')} defaultValue={billingFirstName} onChangeEvent={(e) =>setBillingFirstName(e.target.value)}/>
                        </CCol> 
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={!editBilling} inputClassName="form-control patient-detail-form-input border-blue" inputId="billingLastName" inputRequired={true} feedBackText={t('patient.detail.validation.billingLastName')} inputLabel={t('patient.detail.billingLastName')} defaultValue={billingLastName} onChangeEvent={(e) =>setBillingLastName(e.target.value)}/>
                        </CCol> 
                        <CCol md={3}>
                            <FormControl maxLength={256} disabled={!editBilling} inputClassName="form-control patient-detail-form-input border-blue" inputId="billingMiddleName" inputRequired={false} inputLabel={t('patient.detail.billingMiddleName')} defaultValue={billingMiddleName} onChangeEvent={(e) =>setBillingMiddleName(e.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <SelectControl inputClassName="patient-detail-form-input border-blue" disabled={!editBilling} inputId="gender" options={adminGenderTypes} inputRequired inputLabel={t('patient.detail.adminsitrativeGender')} feedBackText={t('patient.detail.validation.adminsitrativeGenderRequired')} defaultValue={admingenderrefid} onChangeEvent={event => setAdmingenderrefid(event.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <FormControl maxLength={11} disabled={!editBilling} inputClassName="form-control patient-detail-form-input border-blue" inputId="mbi" feedBackText={t('patient.detail.validation.mbi')} inputLabel={t('patient.detail.mbi')} defaultValue={mbi} onChangeEvent={(e) =>setMbi(e.target.value)}/>
                        </CCol> 
                        <CCol md={3}>
                            <FormControl maxLength={20} disabled={!editBilling} inputClassName="form-control patient-detail-form-input border-blue" inputId="medicaidNumber" feedBackText={t('patient.detail.validation.medicaid')} inputLabel={t('patient.detail.medicaid')} defaultValue={medicaidNumber} onChangeEvent={(e) =>setMedicaidNumber(e.target.value)}/>
                        </CCol>
                        <CCol md={3}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker 
                                    disabled={!editBilling}
                                    disableFuture
                                    label={t('patient.detail.billingdob')}
                                    value={billingDob}
                                    onChange={(newValue) => {
                                        setBillingDob(newValue);
                                    }}
                                    renderInput={(params) => <TextField className="blue-date-picker border-blue" required {...params}/>}
                                />
                                {
                                    validated && billingDob == null &&
                                    <CFormFeedback invalid className="message-error">{t('patient.detail.validation.billingdob')}</CFormFeedback>
                                }
                            </LocalizationProvider>    
                        </CCol>
                        <div className="example"><ul className="nav nav-underline" role="navigation"></ul></div>
                        <CCol md={4}>
                            <FormControl maxLength={256} inputClassName="patient-detail-form-input" disabled={!edit} inputId="preferredName" inputRequired={false} inputLabel={t('patient.detail.preferredName')} defaultValue={preferredname} onChangeEvent={(e) =>setPreferredname(e.target.value)}/>
                        </CCol>                 
                        <CCol md={4}>
                            <FormControl maxLength={256} inputClassName="patient-detail-form-input" disabled={!edit} inputId="previousName" inputRequired={false} inputLabel={t('patient.detail.previousName')} defaultValue={previousname} onChangeEvent={(e) =>setPreviousname(e.target.value)}/>
                        </CCol>
                        <CCol md={4}>
                            <FormControl maxLength={256} inputClassName="patient-detail-form-input" disabled={!edit} inputId="motherMaidenName" inputRequired={false} inputLabel={t('patient.detail.motherMaidenName')} defaultValue={mothermaidenname} onChangeEvent={(e) =>setMothermaidenname(e.target.value)}/>
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="genderAtBirth" options={genderAtBirths} inputLabel={t('patient.detail.genderAtBirth')} feedBackText={t('patient.detail.validation.genderAtBirth')} defaultValue={genderatbirthrefid} onChangeEvent={event =>setGenderatbirthrefid(event.target.value)}/>
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="genderIdentityRefId" options={genderIdentities} inputLabel={t('patient.detail.genderIdentity')} feedBackText={t('patient.detail.validation.genderIdentity')} defaultValue={genderidentityrefid} onChangeEvent={(e) =>setGenderidentityrefid(e.target.value)}/>    
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="sexualOrientationRefId" options={sexualOrientations} inputLabel={t('patient.detail.sexualOrientation')} feedBackText={t('patient.detail.validation.sexualOrientation')} defaultValue={sexualorientationrefid} onChangeEvent={(e) =>setSexualorientationrefid(e.target.value)}/>
                        </CCol>
                        {/* <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="raceRefId" options={races} inputRequired inputLabel={t('patient.detail.race')} feedBackText={t('patient.detail.validation.race')} defaultValue={racerefid} onChangeEvent={(e) =>setRacerefid(e.target.value)}/>
                        </CCol> */}
                        <CCol md={4} className="languagePreferredName">          
                            <CRow>  
                            <CCol md={11} >
                            <Autocomplete       
                                disabled={!edit}
                                //key="preferredLanguage"                             
                                id="combo-box-demo"
                                className="autocomplete"
                                onChange={(event: any, newValue: any | null) => {
                                    setRace(newValue)
                                }}
                                options={races}
                                getOptionLabel={(option) => option}
                                defaultValue={race}
                                renderInput={(params) => <><TextField {...params} label={t('patient.detail.race')}/></>}
                            />          
                            </CCol>       
                            <CCol md={1}>
                                <img src={MultiRaceIcon} alt="Updox" className="multi-race-icon" onClick={() => {showRaces()}}/>
                            </CCol>     
                            </CRow>       
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="ethnicityRefId" options={ethnicities} inputLabel={t('patient.detail.ethnicity')} feedBackText={t('patient.detail.validation.ethnicity')} defaultValue={ethnicityrefid} onChangeEvent={(e) =>setEthnicityrefid(e.target.value)}/>
                        </CCol>      
                        <CCol md={4}></CCol>                  
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="maritalStatusRefId" options={maritalStatus} inputLabel={t('patient.detail.maritalStatus')} feedBackText={t('patient.detail.validation.maritalStatus')} defaultValue={maritalstatusrefid} onChangeEvent={(e) =>setMaritalstatusrefid(e.target.value)}/>
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="employmentStatusRefId" options={employmentStatus} inputLabel={t('patient.detail.employmentStatus')} feedBackText={t('patient.detail.validation.employmentStatus')} defaultValue={employmentstatusrefid} onChangeEvent={(e) =>setEmploymentstatusrefid(e.target.value)}/>
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="millitaryStatusRefIf" options={millitaryStatus} inputRequired={requiredMillitaryStatus()} inputLabel={t('patient.detail.militaryStatus')} feedBackText={t('patient.detail.validation.militaryStatus')} defaultValue={millitarystatusrefid} onChangeEvent={(e) =>setMillitarystatusrefid(e.target.value)}/>
                        </CCol>
                        <CCol md={4} className="languagePreferredName">                        
                            <Autocomplete       
                                disabled={!edit}
                                key="preferredLanguage"                             
                                id="combo-box-demo"
                                className="autocomplete"
                                onChange={(event: any, newValue: any | null) => {
                                    setPreferredLanguage(newValue)
                                }}
                                options={languages}
                                getOptionLabel={(option) => option.text}
                                defaultValue={preferredLanguage}
                                renderInput={(params) => <TextField {...params} label={t('patient.detail.languagePreferred')}/>}
                            />
                        </CCol>
                        <CCol md={4}>
                            <SelectControl inputClassName="patient-detail-form-input" disabled={!edit} inputId="languageProficiencyRefId" options={languageProficiencies} inputLabel={t('patient.detail.languageProficiency')} feedBackText={t('patient.detail.validation.languageProficiency')} defaultValue={languageproficiencyrefid} onChangeEvent={(e) =>setLanguageproficiencyrefid(e.target.value)}/>
                        </CCol>
                        <CCol md={2}>
                            <CFormCheck 
                                disabled={!edit} 
                                label={t('patient.detail.languageTranslator')}
                                checked={languageTranslator}
                                onChange={(e) => setLanguageTranslator(e.target.checked)}
                            />
                        </CCol>   
                        <CCol md={2}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DateTimePicker disabled={!edit}       
                                    label={t('patient.detail.dateOfDeath')}
                                    value={dodvalue}     
                                    onChange={(newValue) => {
                                        setDodValue(newValue);
                                    }}
                                    renderInput={(params) => <TextField {...params}/>}
                                    maxDateTime={new Date()}
                                    minDateTime={minDateTimeOfDeath}
                                />
                                {
                                    validated && dodvalue === "Invalid Date" &&
                                    <CFormFeedback invalid className="message-error">{t('patient.detail.validation.dod')}</CFormFeedback>
                                }
                            </LocalizationProvider>  
                        </CCol>                        
                        <NPI 
                            pcpnpiState={[pcpnpi,setPcpnpi]} 
                            pcpnameState={[pcpname,setPcpname]} 
                            pcpphonenumberState={[pcpphonenumber,setPcpphonenumber]}
                            states={getReferencesByType(props.references,configData.REFERENCE_TYPES.STATES)}
                        />                                             
                        <CCol xs={12} className={"txt-ar"}>
                            { (edit || editBilling) && <CButton type="submit" className="float-right btn-main">{t('global.buttons.text.update')}</CButton> }
                        </CCol>
                        <CModal style={{width:"300px"}} alignment="center" backdrop="static" visible={visibleRace} onClose={() => {setVisibleRace(false);}}>
                            <ModalHeader titleCode={t('patient.detail.race')} />
                            {
                                <CForm className="row g-3 needs-validation mx-0">
                                    <CModalBody className="form-body">
                                        <CRow>
                                            <CCol md={12}>
                                            <CMultiSelect className="app-form-input" onChange={onSelectRaceChange} id="rolesMultiSelect" placeholder={t('global.multiselect.placeholder')} options={raceOptions} />
                                            </CCol>
                                        </CRow>
                                    </CModalBody>
                                    <ModalFooter>
                                        <CButton type="button" className="float-right btn-main" onClick={() => updateRaces()}>{t('global.buttons.text.update')}</CButton>
                                    </ModalFooter>
                                </CForm>
                            }
                        </CModal>
                    </CForm>
                    
                }
            </CCardBody>
        </CCard>
    )
}


export default Detail;
