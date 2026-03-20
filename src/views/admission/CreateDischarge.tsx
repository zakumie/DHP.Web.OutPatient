import { FormEvent, useContext, useEffect, useRef, useState } from "react";
import { CButton, CCol, CForm, CModal, CModalBody, CRow, CLoadingButton } from "@coreui/react-pro";
import { TextField } from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { t } from "i18next";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import moment from "moment";

import ErrorAlertsContainer from "../../components/containers/ErrorAlertsContainer";
import FormControl from "../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../components/form/SelectControl";
import AdmissionService, { Admission, DischargeDispositionDetails, DischargeRequest } from "../../services/AdmissionService";
import ReferenceService, { Reference } from "../../services/ReferenceService";
import configData from "../../config.json";
import { IdentityResult, KeyValuePair, User } from "../../services/AdministrationService";
import { ESignature } from "../account/ESignature";
import { GlobalContext } from "../../contexts/GlobalContext";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import '../../scss/_patient.scss'
import { ModalHeader } from "../../components/modals/ModalHeader";
import { ModalFooter } from "../../components/modals/ModalFooter";
import { IdentityError } from "../../helpers/ErrorsHelper";
import TextAreaControl from "../../components/form/TextAreaControl";
import { CareTypeHistoryItem } from "services/AdmissionService";


export type EditDischargeProps = {
  admission: Admission,
  callBack: any,
  user: User,
  showModalOnLoad?: boolean,
  handleShowModal?: any,
  latestCareType?: CareTypeHistoryItem
}

type AutocompleteOption = {
  id: string,
  label: string
}

type RequiresSignature = {
  requiresSignature: boolean
}

function CreateDischarge({admission, callBack, user, showModalOnLoad, handleShowModal, latestCareType}: EditDischargeProps) {
  const [dodTypes, setDodTypes] = useState<Reference[]>([]);
  const [dischargeDispositionDetails, setDischargeDispositionDetails] = useState<{ [id: string]: DischargeDispositionDetails}>({});
  const [dischargeActionCodes, setDischargeActionCodes] = useState<SelectOption[]>([]);
  const [dischargeLocationTypes, setDischargeLocationTypes] = useState<SelectOption[]>([]);
  const [pregnancyStatus, setPregnancyStatus] = useState<SelectOption[]>([]);
  const [tobaccoUses, setTobaccoUses] = useState<SelectOption[]>([]);
  const [mannerOfDeaths, setMannerOfDeaths] = useState<SelectOption[]>([]);
  const [codOptions, setCodOptions] = useState<AutocompleteOption[]>([]);
  const [uCodOptions1, setUCodOptions1] = useState<AutocompleteOption[]>([]);
  const [uCodOptions2, setUCodOptions2] = useState<AutocompleteOption[]>([]);
  const [uCodOptions3, setUCodOptions3] = useState<AutocompleteOption[]>([]);
  const [codOnsetUnits, setCodOnsetUnits] = useState<SelectOption[]>([]);
  const [dischargeId, setDischargeId] = useState<string | undefined>(undefined);
  const [dischargeToLocationTypeRefId, setDischargeToLocationTypeRefId] = useState<string | undefined>(undefined);
  const [dischargeToLocationName, setDischargeToLocationName] = useState<string | undefined>(undefined);
  const [dischargeDate, setDischargeDate] = useState<Date | null>(new Date());
  const [dod, setDod] = useState<Date | null>(null);
  const [dodTypeId, setDodTypeId] = useState<string | undefined>(undefined);
  const [wasExaminerContacted, setWasExaminerContacted] = useState<boolean | undefined>(undefined);
  const [wasAutopsyPerformed, setWasAutopsyPerformed] = useState<boolean | undefined>(undefined);
  const [autopsyResults, setAutopsyResults] = useState<boolean | undefined>(undefined);
  const [tobaccoUseId, setTobaccoUseId] = useState<string | undefined>(undefined);
  const [pregnancyStatusId, setPregnancyStatusId] = useState<string | undefined>(undefined);
  const [mannerOfDeathId, setMannerOfDeathId] = useState<string | undefined>(undefined);
  const [transerReason, setTranserReason] = useState<string | undefined>(undefined);
  const [significantConditions, setSignificantConditions] = useState<string | undefined>(undefined);
  const [immediateCod, setImmediateCod] = useState<AutocompleteOption | null>(null);
  const [immediateCodOnset, setImmediateCodOnset] = useState<string>('');
  const [immediateCodOnsetUnitId, setImmediateCodOnsetUnitId] = useState<string | undefined>(undefined);
  const [underlyingCod1, setUnderlyingCod1] = useState<AutocompleteOption | null>(null);
  const [underlyingCod1Onset, setUnderlyingCod1Onset] = useState<string>('');
  const [underlyingCod1OnsetUnitId, setUnderlyingCod1OnsetUnitId] = useState<string | undefined>(undefined);
  const [underlyingCod2, setUnderlyingCod2] = useState<AutocompleteOption | null>(null);
  const [underlyingCod2Onset, setUnderlyingCod2Onset] = useState<string>('');
  const [underlyingCod2OnsetUnitId, setUnderlyingCod2OnsetUnitId] = useState<string | undefined>(undefined);
  const [underlyingCod3, setUnderlyingCod3] = useState<AutocompleteOption | null>(null);
  const [underlyingCod3Onset, setUnderlyingCod3Onset] = useState<string>('');
  const [underlyingCod3OnsetUnitId, setUnderlyingCod3OnsetUnitId] = useState<string | undefined>(undefined);
  const [canDischarge, setCanDischarge] = useState(false);
  const [requiresDeathInfo, setRequiresDeathInfo] = useState(false);
  const [requiresTransferInfo, setRequiresTransferInfo] = useState(false);
  const [requiresSignature, setRequiresSignature] = useState(false);
  const [errors, setErrors] = useState<IdentityError[]>([]);
  const [validated, setValidated] = useState<boolean>(false);
  const [showModal, setshowModal] = useState(showModalOnLoad ?? false);
  const [signedDate, setSignedDate] = useState<Date|undefined>(undefined);
  const [providerSignatureUrl, setProviderSignatureUrl] = useState<string|null|undefined>(user?.signature);
  const [allowSignatureEdit, setAllowSignatureEdit] = useState(true);
  const [isLoading, setLoading] = useState(false);
  const [minDateTimeOfDeath, setMinDateTimeOfDeath] = useState<Date | null>(null);
  const maxDateTimeOfDeath = new Date();

  const submitButton = useRef(null);
  const admissionService = new AdmissionService();
  const doneTypingInterval = 500;
  const allCodOptions: any[][] = [];
  const claims = user?.claims;
  const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
  const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
  const globalInfo = useContext(GlobalContext);
  let typingTimer: any;
  
  const enum CodType {
    Immediate,
    UnderlyingOne,
    UnderlyingTwo,
    UnderlyingThree
  }

  allCodOptions[CodType.Immediate] = codOptions;
  allCodOptions[CodType.UnderlyingOne] = uCodOptions1;
  allCodOptions[CodType.UnderlyingTwo] = uCodOptions2;
  allCodOptions[CodType.UnderlyingThree] = uCodOptions3;

  const handleClose = () => {
    if (handleShowModal)
      handleShowModal(false);

    setshowModal(false);
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
    setLoading(true);
    const form = event.currentTarget
    event.preventDefault()
    event.stopPropagation()
      
    if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
      const dischargeRequest = await buildDischargeRequest();

      if (!validateDischargeRequest(dischargeRequest)) {
        setLoading(false);
        return false;
      }
      
      let identityResult: IdentityResult = await admissionService.UpdateDischarge(admission.id, dischargeRequest);
      if (identityResult.succeeded === true) {
        setErrors([]);
        globalInfo?.setSeverityType(Severity.Success);
        globalInfo?.setNotificationMessage(t('admission.notifications.confirmdischarge'));
        handleClose();

        if (callBack)
          callBack();
      }
      else {
        setLoading(false);
        if (identityResult.errors) {
          setErrors(identityResult.errors);
          setValidated(false);
          return false;
        }
        setValidated(false);
        return false;
      }
    }
    setLoading(false);
  }

  const buildDischargeRequest = async () => {
    const dischargeRequest: DischargeRequest = {
      dischargeActionCodeRefId: parseInt(dischargeId!),
      dischargeDate: dischargeDate!,
      dischargeToLocationTypeRefId : parseInt(dischargeToLocationTypeRefId!),
      dischargeToLocationName:dischargeToLocationName,
      significantConditions: significantConditions,
      dataSource: admission.dataSource
    }

    if (requiresTransferInfo)
      dischargeRequest.transferReason = transerReason;

    if (requiresDeathInfo) {
      dischargeRequest.dod = dod;
      dischargeRequest.dodrefId = dodTypeId ? parseInt(dodTypeId) : undefined;
      dischargeRequest.immediateCod = immediateCod ? immediateCod.id : undefined;
      dischargeRequest.immediateCodOnset = immediateCodOnset ? parseInt(immediateCodOnset) : undefined;
      dischargeRequest.immediateCodOnsetUnitRefId = immediateCodOnsetUnitId ? parseInt(immediateCodOnsetUnitId) : undefined;
      dischargeRequest.underlyingCod1 = underlyingCod1 ? underlyingCod1.id : undefined;
      dischargeRequest.underlyingCod1Onset = underlyingCod1Onset ? parseInt(underlyingCod1Onset) : undefined;;
      dischargeRequest.underlyingCod1OnsetUnitRefId = underlyingCod1OnsetUnitId ? parseInt(underlyingCod1OnsetUnitId) : undefined;
      dischargeRequest.underlyingCod2 = underlyingCod2 ? underlyingCod2.id : undefined;
      dischargeRequest.underlyingCod2Onset = underlyingCod2Onset ? parseInt(underlyingCod2Onset) : undefined;
      dischargeRequest.underlyingCod2OnsetUnitRefId = underlyingCod2OnsetUnitId ? parseInt(underlyingCod2OnsetUnitId) : undefined;
      dischargeRequest.underlyingCod3 = underlyingCod3 ? underlyingCod3.id : undefined;
      dischargeRequest.underlyingCod3Onset = underlyingCod1Onset ? parseInt(underlyingCod1Onset) : undefined;
      dischargeRequest.underlyingCod3OnsetUnitRefId = underlyingCod3OnsetUnitId ? parseInt(underlyingCod3OnsetUnitId) : undefined;
      dischargeRequest.wasCoronerContacted = wasExaminerContacted;
      dischargeRequest.wasAutopsyPerformed = wasAutopsyPerformed;
      dischargeRequest.wasCauseOfDeathDetermined = autopsyResults;
      dischargeRequest.dischargeTobaccoUseRefId = tobaccoUseId ? parseInt(tobaccoUseId) : undefined;
      dischargeRequest.dischargePregnancyStatusRefId = pregnancyStatusId ? parseInt(pregnancyStatusId) : undefined;
      dischargeRequest.mannerOfDeathRefId = mannerOfDeathId ? parseInt(mannerOfDeathId) : undefined;
    }

    if (requiresSignature) {
      dischargeRequest.dischargeProviderLicNum = '';
      dischargeRequest.dischargeProviderSigUrl = providerSignatureUrl;
      dischargeRequest.dischargeProviderSigDate = signedDate;
    }

    return dischargeRequest;
  }

  const getCoDReasons = async (codType: CodType, searchPhrase: string) => {
    const codList = await admissionService.GetCodReasons(searchPhrase);
    let codOptions: AutocompleteOption[] = [];

    if (Array.isArray(codList)){
      codOptions = codList.map(item => {
        return { id: item.conceptCode, label: item.preferredConceptName }
      });      
    }

    switch (codType) {
      case CodType.Immediate:
        setCodOptions(codOptions);
        break;
      case CodType.UnderlyingOne:
        setUCodOptions1(codOptions);
        break;
      case CodType.UnderlyingTwo:
        setUCodOptions2(codOptions);
        break;
      case CodType.UnderlyingThree:
        setUCodOptions3(codOptions);
        break;
    }
  }

  const searchCodOptions = (codType: CodType, searchPhrase: string) => {
    clearTimeout(typingTimer);
    
    const exactMatch = allCodOptions[codType].find(item => item.label === searchPhrase);
    if (exactMatch)
      return;

    if (searchPhrase && searchPhrase.length >= 3) {
        typingTimer = setTimeout(function () { getCoDReasons(codType, searchPhrase) }, doneTypingInterval);
    }
  }

  const buildDischargeDispositionDetails = (references: Reference[]) => {
    if (!references || references.length === 0)
      return {};

    let dispositionDetails: { [id: string]: DischargeDispositionDetails; } = {};

    references.forEach(item => {
      let details: DischargeDispositionDetails = JSON.parse(item.text);
      dispositionDetails[item.id.toString()] = details;
    });

    return dispositionDetails;
  }

  const validateDischargeRequest = (request: DischargeRequest): boolean => {
    let isValid = true;
    setErrors([]);

    if (requiresDeathInfo && !(dod)) {
      setErrors([{ code: 'dodrequired', description: t('admission.notifications.dodrequired') }]);
      isValid = false;
    }

    if (requiresTransferInfo && (!transerReason || transerReason === '')){
      setErrors([{ code: 'transferreasonrequired', description: t('admission.notifications.transferreasonrequired') }]);
      isValid = false;
    }

    if (requiresSignature && (!request.dischargeProviderSigDate || !request.dischargeProviderSigUrl)){
      setErrors([{ code: 'signaturerequired', description: t('admission.notifications.signaturerequired') }]);
      isValid = false;
    }

    if (latestCareType && new Date(request.dischargeDate) < new Date(latestCareType.effectiveFromDate)) {
      setErrors([{ code: 'invaliddischargedatecaretypeconflict', description: t('admission.notifications.invaliddischargedatecaretypeconflict') }]);
      isValid = false;
    }
    
    return isValid;
  }

  const signDischarge = async () => {
    setErrors([]);

    if (!providerSignatureUrl){
      setErrors([{ code: 'nosignature', description: t('admission.notifications.nosignature') }]);
      return;
    }
    
    setSignedDate(new Date());
    setAllowSignatureEdit(false);
  }

  const handleSignatureUpdate = (fileName: string|null|undefined) => {
    if (!fileName)
      return;

    setProviderSignatureUrl(fileName);
  }

  useEffect(() => {
    if (!dodTypeId || dodTypes.length === 0)
      return;

    const selectedDod = dodTypes.filter(x => x.id.toString() === dodTypeId);

    if (!selectedDod)
      return;

    const dodConfig: RequiresSignature = JSON.parse(selectedDod[0].text);
    setRequiresSignature(dodConfig.requiresSignature);
  }, [dodTypeId, dodTypes])

  useEffect(() => {    
  }, [dischargeId, dischargeDispositionDetails])

  useEffect(() => {
    let isMounted = true;
    if (admission) {
      setCanDischarge(!admission.dischargeDate);

      if (!admission.dischargeDate){
        const fecthData = () => {
          const referenceService = new ReferenceService();
          const refDodType = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.DODTYPE);
          const refDischargeActionCodes = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.DISCHARGEACTIONCODE);
          const refPregnancyStatus = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.DISCHARGEPREGNANCYSTATUS);
          const refTobaccoUse = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.DISCHARGETOBACCOUSE);
          const refMannerOfDeath = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.MANNEROFDEATH);
          const refCodOnsetUnnit = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.CODONSETUNIT);
          const refDischargeLocationTypes = referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.DISCHARGELOCATIONTYPE);
          Promise.all([refDodType, refDischargeActionCodes, refPregnancyStatus, refTobaccoUse, refMannerOfDeath, refCodOnsetUnnit,refDischargeLocationTypes])
            .then(([dod, disDis, preg, tobacco, mod, codUnit,disLocationTypes]) => {
              if (isMounted) {
                const dispositionDetails = buildDischargeDispositionDetails(disDis);

                setDischargeDispositionDetails(dispositionDetails);
                setDodTypes(dod);
                setPregnancyStatus(preg.sort((a, b) => (a.orderby ?? 0) - (b.orderby ?? 0))
                  .map(item => { return { value: item.id.toString(), label: item.value }}));
                setTobaccoUses(tobacco.sort((a, b) => (a.orderby ?? 0) - (b.orderby ?? 0))
                  .map(item => { return { value: item.id.toString(), label: item.value }}));
                setMannerOfDeaths(mod.sort((a, b) => (a.orderby ?? 0) - (b.orderby ?? 0))
                  .map(item => { return { value: item.id.toString(), label: item.value }}));
                setCodOnsetUnits(codUnit.map(item => { return { value: item.id.toString(), label: item.value }}));
                setDischargeActionCodes(disDis.sort((a, b) => (a.orderby ?? 0) - (b.orderby ?? 0))
                  .map(item => { return { value: item.id.toString(), label: item.value }}));
                setDischargeLocationTypes(disLocationTypes.map(item => { return { value: item.id.toString(), label: item.value }}));     
              }
            })
        }

        fecthData();
      }

      if (admission.admissionDate) {
        setMinDateTimeOfDeath(moment.utc(admission.admissionDate).local().toDate());
      }

      return () => { isMounted = false; };
    }
  }, [admission]);

  return (
    <>
      {showModalOnLoad === undefined &&
        <CButton 
          size="sm" 
          color="danger" 
          className="ml-1 delete-btn-secondary-2" 
          disabled={!canDischarge} 
          onClick={() => setshowModal(true)}
        >
          {t('admission.buttons.text.discharge')}
        </CButton>}
      <CModal size="xl" alignment="center" backdrop="static" visible={showModal} onClose={() => handleClose() }>
        <ModalHeader titleCode="admission.modals.dischargetitle" />
        <CForm className="row g-3 needs-validation mx-0" validated={validated} onSubmit={handleSubmit}>
          <CModalBody className="form-body">
            <CRow>
              <CCol md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DateTimePicker
                    renderInput={(props) => <TextField required {...props} />}
                    label={t('admission.labels.dischargedate')}
                    value={dischargeDate}
                    onChange={(newValue) => {
                      setDischargeDate(newValue);
                    }}
                  />
                </LocalizationProvider>
              </CCol>
              <CCol md={9}>
                <SelectControl 
                  inputId="inputDischargeId"  
                  inputClassName="app-form-input"
                  inputRequired 
                  inputLabel={t('admission.labels.dischargeActionCode')} 
                  options={dischargeActionCodes}  onChangeEvent={event => setDischargeId(event.target.value)} defaultValue={dischargeId ?? undefined}/>           
              </CCol>
            </CRow>
            <CRow>
              <CCol md={3}>
                <SelectControl 
                    inputId="dischargeToLocationTypeRefId"  
                    inputClassName="app-form-input"
                    inputRequired={false} 
                    inputLabel={t('admission.labels.dischargedLocationType')} 
                    options={dischargeLocationTypes}  onChangeEvent={event => setDischargeToLocationTypeRefId(event.target.value)} defaultValue={dischargeToLocationTypeRefId ?? undefined}/>
              </CCol>
              <CCol md={9}>
                <FormControl 
                    inputClassName="app-form-input"
                    maxLength={100} 
                    inputId="dischargeToLocationName" 
                    inputRequired={false} 
                    inputLabel={t('admission.labels.dischargeToLocationName')} 
                    defaultValue={dischargeToLocationName} 
                    onChangeEvent={event => setDischargeToLocationName(event.target.value)} 
                  />
              </CCol>
            </CRow>
            <CRow className="mb-3">
              <CCol md={3} className="mb-3">
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DateTimePicker
                      renderInput={(props) => <TextField required={requiresDeathInfo} {...props} />}
                      label={t('admission.labels.deathdate')}
                      value={dod}
                      onChange={(newValue) => {
                        setDod(newValue);
                      }}
                      maxDateTime={maxDateTimeOfDeath}
                      minDateTime={minDateTimeOfDeath}
                    />
                  </LocalizationProvider>
              </CCol>
              <CCol md={9}>
                <TextAreaControl
                  inputId="significantConditions" 
                  inputClassName='app-form-input' 
                  inputRequired={false} 
                  inputLabel={t('admission.labels.significantconditions')} 
                  defaultValue={significantConditions} 
                  onChangeEvent={event => setSignificantConditions(event.target.value)}/>
              </CCol>
            </CRow> 
            <div className={requiresSignature ? "" : "hidden"}>              
              <CRow className="mb-3">
                <CCol>
                  <ESignature callBack={handleSignatureUpdate} allowEdit={allowSignatureEdit} user={user} />
                </CCol>
              </CRow>
              <CRow className="mb-3">
                <CCol>
                  {signedDate 
                  ? <h6 className="mt-3">{t('global.labels.signed')}: {moment(signedDate).format(`${dateFormat} ${timeFormat}`)}</h6>
                  : <CButton id="signDischarge" className="btn-main" onClick={signDischarge}>
                      {t('global.buttons.text.sign')}
                    </CButton>
                  }                  
                </CCol>
              </CRow>
            </div>
            <ErrorAlertsContainer errors={errors} />
          </CModalBody>
          <ModalFooter>
            <>
              <CButton className="app-cancel-btn me-2" onClick={() => handleClose() }>
                {t('global.buttons.text.close')}
              </CButton>
              <CLoadingButton 
                ref={submitButton} 
                className="app-warning-btn ms-2" 
                type="submit"
                disabled={isLoading}
                loading={isLoading} 
              >
                {t('admission.buttons.text.discharge')}
              </CLoadingButton>
            </>
          </ModalFooter>
        </CForm>
      </CModal>
    </>
  );
}

export default CreateDischarge;