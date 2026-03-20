import { memo, useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CButton } from "@coreui/react-pro";

import DrFirstService, {
  SsoRequest,
  UploadDataRequest,
  UploadProblemsRequest,
  TGetRcopiaIntegrationPatientsRequest,
  TGetRcopiaIntegrationPatientsResponse
} from "services/DrFirstService";
import PersonService from "services/PersonService";
import PatientProblemService, { PatientProblem } from "services/PatientProblemService";

import { useCurrentUser } from "modules/current-user";
import { SecondaryButton } from 'components/buttons/SecondaryButton';
import Spinner from 'components/loader/Spinner';

import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import configData from 'config.json';
import addeRXIcon from 'assets/images/drfirst/addeRXIcon.svg';
import eRxIcon from 'assets/images/drfirst/eRxIcon.svg';
import { Severity } from 'components/notifications/GeneralSnackBar';

export enum SSoButtonDisplayType {
  'AddErxButton',
  'ErxButton'
}

const isRcopiaPatientOutdated = (mpiLastUpdatedDate:null | string, rcopiaMpiLastUpdatedDate: null | string):boolean => {
  // no need to update the Patient data in Rcopia if the Patient haven't been updated in DB yet
  if (!mpiLastUpdatedDate) return false;
  // always update the Patient data in Rcopia if it has never been updated in Rcopia before
  if (!rcopiaMpiLastUpdatedDate) return true;

  // update Patient data in Rcopia if Patient data in Rcopia are outdated
  const mpiLastUpdatedDateObj = new Date(mpiLastUpdatedDate);
  const rcopiaMpiLastUpdatedDateObj = new Date(rcopiaMpiLastUpdatedDate);

  return mpiLastUpdatedDateObj > rcopiaMpiLastUpdatedDateObj;
}

const ERXSSoButton = ({patientId, buttonMode, disabled}:{patientId?:string, buttonMode: SSoButtonDisplayType, disabled?:boolean}) => {
  const userOrgId = useCurrentUser().orgid;
  const globalInfo = useGlobalContext();
  const { t } = useTranslation();
  const canMakePrescription = HasUserPermission(configData.PERMISSIONS.CREATE_PRESCRIPTIONS, globalInfo?.Permissions);

  // const [ssoUrl, setssoUrl] = useState<string>("");
  const [isLoading, setLoading] = useState<boolean>(false);
  const [orgId, setOrgId] = useState<string>(sessionStorage.getItem("sorgid") ?? "");

  // organization ID
  const  handleStorageOrgId = useCallback(() => {
    const orgId = sessionStorage.getItem("sorgid")
    if (orgId) {
      setOrgId(orgId)
    }
  },[])

  useEffect(() => {
    window.addEventListener('storage', handleStorageOrgId)
    return () => {
      window.removeEventListener('storage', handleStorageOrgId)
    }
  }, [handleStorageOrgId ])

  const callDrFirstSSO = async (e:React.MouseEvent<HTMLElement>) => {    
    // stop event bubbling if the erx button inside another button (as in PN tabs)
    e.stopPropagation()
    // if no patientId or is already called - return
    if(!patientId || isLoading) return;
    // services
    const personService = new PersonService();
    const drFirstService = new DrFirstService();
    const patientProblemService = new PatientProblemService();
    // requests
    const ssoRequest: SsoRequest = {
      patientId: patientId as string,
      locationId: orgId,
      startupScreen: "patient",
      limpMode: "n"
    }
    const uploadDataRequest: UploadDataRequest = {  
      patientId: patientId as string,
      orgId: orgId as string,
      command: "send_patient" as string
    }

    const sendProblemsToRcopia = async (problems:PatientProblem[]) => {
      // do nothing if no problems
      if(!problems.length) return;

      const activeProblemsIds = problems
        .filter((problem:PatientProblem):boolean => {
          return problem.status === 'Active'
            || (problem.status === null && problem.resolvedDate === null) // pulled from PCC, resolvedDate is null means the problem is active
            || (problem.status === null && problem.resolvedDate != null && new Date(problem.resolvedDate) > new Date()); // pulled from PCC, resolvedDate is future means the problem is active
        })
        .map((problem:PatientProblem):string => problem.id)

      // do nothing if no active problems
      if(!activeProblemsIds.length) return;

      // send active problems only
      const sendProblemsRequest: UploadProblemsRequest = {
        problemId: activeProblemsIds as string[],
        orgId: orgId as string,
        patientId: patientId as string,
        command: "send_problem" as string,
        status: "<Active/>"
      }
      await drFirstService.UploadData(sendProblemsRequest);
    }

    const updateProblemsInRcopia = async (problems:PatientProblem[], lastUpdatedProblemsInRcopiaDate:null | string):Promise<void> => {
      // do nothing if no problems
      if(!problems.length) return;
      // if problems have never been updated in Rcopia before
      // send active problems assuming this is the first time
      if(!lastUpdatedProblemsInRcopiaDate) {
        await sendProblemsToRcopia(problems);
        return;
      }

      let newActiveProblems:PatientProblem[] = [];
      let updatedProblems:PatientProblem[] = [];
      for(const problem of problems) {
        const lasUpdatedProblemDate:Date = problem.updatedDate || problem.createdDate!;
        const lasUpdatedProblemDateObj = new Date(lasUpdatedProblemDate);
        const lastUpdatedProblemsInRcopiaDateObj = new Date(lastUpdatedProblemsInRcopiaDate);
        if(lasUpdatedProblemDateObj > lastUpdatedProblemsInRcopiaDateObj) {
          const isProblemActive = problem.status === 'Active'
            || (problem.status === null && problem.resolvedDate === null)
            || (problem.status === null && problem.resolvedDate != null && new Date(problem.resolvedDate) > new Date())
          if(isProblemActive) {
            newActiveProblems.push(problem)
          } else {
            updatedProblems.push(problem);
          }
        }
      }

      if(newActiveProblems.length) {
        await sendProblemsToRcopia(newActiveProblems);
      } 
      if(updatedProblems.length) {
        const updateProblemsRequest: UploadProblemsRequest = {
          problemId: updatedProblems.map(problem => problem.id) as string[],
          orgId: orgId as string,
          patientId: patientId as string,
          command: "send_problem" as string,
          status: "<Resolved/>"
        }
        await drFirstService.UploadData(updateProblemsRequest);
      }
    }

    try {
      setLoading(true);
      const rcopiaIntegrationPatientDetailsRequest:TGetRcopiaIntegrationPatientsRequest = {
        personId: patientId as string,
        providerOrgId: userOrgId as string
      }

      const rcopiaIntegrationPatientDetails: TGetRcopiaIntegrationPatientsResponse[] = await drFirstService.getRcopiaIntegrationPatientDetails(rcopiaIntegrationPatientDetailsRequest);
      const rcopiaIntegrationPatientResponse = rcopiaIntegrationPatientDetails[0];

      const patientRcopiaId:string| null = rcopiaIntegrationPatientResponse?.rcopiaId ? rcopiaIntegrationPatientResponse.rcopiaId.toString() : null;
      const mpiLastUpdatedDate:string | null = rcopiaIntegrationPatientResponse?.mpiLastUpdatedDate ?? null; // last Updated Patient Data In DB Date
      const rcopiaMpiLastUpdatedDate:string | null = rcopiaIntegrationPatientResponse?.rcopiaMpiLastUpdatedDate ?? null; // last Updated Patient Data In Rcopia Date
      const lastUpdatedProblemsInRcopiaDate:string | null = rcopiaIntegrationPatientResponse?.rcopiaPmhLastUpdatedDate ?? null;

      const patientAddresses: any[] = await personService.getAddressByPerson(patientId as string)
        .then((response) => {
          return response.data;
        });

      if(!patientAddresses || !patientAddresses.length) {
        // stop SSO if there are no addresses and show alert
        globalInfo?.setSeverityType(Severity.Error);
        globalInfo?.setNotificationMessage(t('drfirst.messages.noaddresseserror'));
        return;
      }

      const patientVaildAddresses = await personService.getPatientValidAddresses(patientId as string);
      if(!patientVaildAddresses || !patientVaildAddresses.length) {
        // stop SSO if there are no VALID addresses and show alert
        globalInfo?.setSeverityType(Severity.Error);
        globalInfo?.setNotificationMessage(t('drfirst.messages.novalidaddresseserror'));
        return;
      }

      const problems:PatientProblem[] = await patientProblemService.GetPatientProblemsById(patientId, true);

      if(patientRcopiaId == null) {
        // if there is no that patient in Rcopia - create the new one
        await drFirstService.UploadData(uploadDataRequest);
        // and send active problems to Rcopia - no need to check if they were updated
        await sendProblemsToRcopia(problems);
      } else {
        // if there IS patient in Rcopia
        // update Patient's data in Rcopia if need
        if(isRcopiaPatientOutdated(mpiLastUpdatedDate, rcopiaMpiLastUpdatedDate)) {
          // the last updated data Patient's data in Rcopia is before then the 
          // last updated Patient's data in DB - update Patient's data in Rcopia
          await drFirstService.UploadData(uploadDataRequest);
        }

        // update Problems in Rcopia
        await updateProblemsInRcopia(problems, lastUpdatedProblemsInRcopiaDate)
      }
      // make sso request
      const GetSsoUrl: string = await drFirstService.GetSso(ssoRequest); 
      // open Rcopia browser tab
      window.open(GetSsoUrl, 'rcopiawindow');
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false);
    }
  }      

  const renderButton = () => {
    switch (buttonMode) {
      case SSoButtonDisplayType.AddErxButton: {
        return (
          <SecondaryButton
              disabled={disabled || isLoading}
              onClick={callDrFirstSSO}
              style={{ padding: '2px' }}
          >
            <img src={eRxIcon} alt="eRx" style={{ width: '24px', height: '24px' }}/>
          </SecondaryButton>
        )
      }
      case SSoButtonDisplayType.ErxButton: {
        return (
          <CButton
            className="btn-add ms-2"
            disabled={isLoading}
            size="sm"
            type="button"
            onClick={callDrFirstSSO}
          >
            <img src={addeRXIcon} alt="+eRx" style={{ width: '24px', height: '16px' }}/>
          </CButton>
        )
      }
      default:
          return (
            <button onClick={callDrFirstSSO}>
              +eRx
            </button>
          );
    }
  }

  if (!canMakePrescription) return <></>;

  return (
    <>
      {renderButton()}
      {isLoading && <Spinner topMargin="-15rem" className="center window-spinner screen-fixed-spinner"/>}
    </>
  )
}

export default memo(ERXSSoButton);
