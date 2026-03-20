import { AxiosError } from "axios";
import { GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import CommonApi from './CommonApi';
import configData from './endpoints.json';

type PrescriptionStatus = "Completed" | "Pending" | "Canceled" | "Undeliverable" | "Deleted";
export type StartupScreenType = "patient" | "report" | "message";

interface BaseMedication {
  id: string,
  patientId: string,

  drugDescription: string,
  drugBrandName: string,
  drugForm: string,
  drugStrength: string,

  route: string;

  dose: number,
  doseUnit: string;
  doseTiming: string,
  doseOther: string,
  duration: number,

  pharmacyName: string,
  pharmacyAddress: string,
  pharmacyCity: string,
  pharmacyState: string,
  pharmacyZip: string,
  pharmacyPhone: string,

  quantity: number, 
  quantityUnit: string,
  
  providerFirstName: string,
  provideLastname: string
}

export interface PrescriptionInterface extends BaseMedication {
  createdDate: Date | string,
  signedDate: Date | string,
  stopDate: Date | string,
  status: PrescriptionStatus
}

export interface MedicationInterface extends BaseMedication {
  startDate: Date | string,
  stopDate: Date | string
}

export type SsoRequest = {  
  patientId?: string | null,
  locationId: string | null,
  startupScreen: StartupScreenType,
  limpMode: "n" | "y" // patient - n, report - y, message - y
}

export interface UploadDataRequest {  
  patientId: string | null,
  orgId: string | null,
  command: string|null  
}

export interface UploadProblemsRequest extends UploadDataRequest {
  problemId?: string[],
  status: '<Active/>' | '<Inactive/>' | '<Resolved/>' | '<Deleted/>'   
}

export type DownloadDataRequest = {
  patientId?: string,
	command: string,
  status?: string
}

export type GetNotificationsCountRequest = {
  ReturnPrescriptionIDs: string,
	command: string,
  Type: "all" | "refill" | "rxchange" | "rx_pending" | "rx_need_signingrx_orders_pending"
}

export type TGetRcopiaIntegrationPatientsRequest = {
  id?: string,
  personId: string,
  providerOrgId: string,
  rcopiaId?: string
}

export type TGetRcopiaIntegrationPatientsResponse = {
  id: string,
  personId: string
  providerOrgId: string
  rcopiaId: number,
  rcopiaMpiLastUpdatedDate: string,
  mpiLastUpdatedDate: string,
  rcopiaPmhLastUpdatedDate: string,
  addressSentToRcopiaRefId: number,
  addressSentToRcopiaStatus: boolean
}

const getPrescriptionStatus = (
  voided:string,
  deleted:string,
  completionAction:string,
  undeliverableDate:string | undefined
):PrescriptionStatus => {
  if(voided === "y") return "Canceled";
  if(deleted === "y") return "Deleted";
  if(undeliverableDate) return "Undeliverable";
  if(completionAction && completionAction.includes("signed")) return "Completed";
  return "Pending"
}

export default class DrFirstService extends CommonApi {

  GetSso = async (sso: SsoRequest): Promise<string> => {        
    return await this.post(configData.POST_DRFIRST_SSO, sso)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }  

  UploadData = (request: UploadDataRequest) => {
    return this.post(configData.POST_UPLOAD_DATA, request)
  }

  GetDrFirstNotificationsCount = async (parameters: GetNotificationsCountRequest): Promise<any> => {
    return await this.post(configData.POST_DOWNLOAD_DATA, parameters)
      .then(res => {
        return res.data.response;
      })
      .catch((error: any) => {
        console.log(error);
        return GetErrorsInfoFromException(error);
      });
  }

  // not used
  GetDrFirstProblems = async (parameters: DownloadDataRequest): Promise<any> => {
    return await this.post(configData.POST_DOWNLOAD_DATA, parameters)
      .then(res => {
        return res.data.response;
      })
      .catch((error: any) => {
        console.log(error);
        return GetErrorsInfoFromException(error);
      });
  }

  // not used
  DownloadPrescriptionsData = async (filter: DownloadDataRequest): Promise<PrescriptionInterface[]> => {
    return await this.post(configData.POST_DOWNLOAD_DATA, filter).then(response => {
			return response.data.response.prescriptionList.prescription.map((prescription:any):PrescriptionInterface => {
        const status = getPrescriptionStatus(
          prescription.voided,
          prescription.deleted,
          prescription.completionAction,
          prescription.undeliverableDate
        );
				return {
					id: prescription.rcopiaID,
					patientId: prescription.patient.externalID,

					drugDescription: prescription.sig.drug.drugDescription,
					drugBrandName: prescription.sig.drug.brandName,
					drugForm: prescription.sig.drug.form,
					drugStrength: prescription.sig.drug.strength,

					route: prescription.sig.route,

					dose: prescription.sig.dose,
					doseUnit: prescription.sig.doseUnit,
					doseTiming: prescription.sig.doseTiming,
					doseOther: prescription.sig.doseOther,
					duration: prescription.sig.duration,

					quantity: prescription.sig.quantity,
					quantityUnit: prescription.sig.quantityUnit,

					pharmacyName: prescription.pharmacy?.name,
					pharmacyAddress: prescription.pharmacy?.address1,
					pharmacyCity: prescription.pharmacy?.city,
					pharmacyState: prescription.pharmacy?.state,
					pharmacyZip: prescription.pharmacy?.zip,
					pharmacyPhone: prescription.pharmacy?.phone,

					providerFirstName: prescription.provider.firstName,
					provideLastname: prescription.provider.lastName,

					createdDate: prescription.createdDate ? new Date(prescription.createdDate) : "",
					signedDate: prescription.signedDate ? new Date(prescription.signedDate) : "",
					stopDate: prescription.stopDate ? new Date(prescription.stopDate) : "",

          status: status
				}
			})
		})
		.catch((error: AxiosError<{ additionalInfo: string }>) => {
      console.log(error);
			return null;
		});
  }

  // not used
  DownloadMedicationsData = async (filter: DownloadDataRequest): Promise<MedicationInterface[]> => {
    return await this.post(configData.POST_DOWNLOAD_DATA, filter).then(response => {
			return response.data.response.medicationList.medication.map((medication:any):MedicationInterface => {
				return {
					id: medication.rcopiaID,
					patientId: medication.patient.externalID,

					drugDescription: medication.sig.drug.drugDescription,
					drugBrandName: medication.sig.drug.brandName,
					drugForm: medication.sig.drug.form,
					drugStrength: medication.sig.drug.strength,

					route: medication.sig.route,

					dose: medication.sig.dose,
					doseUnit: medication.sig.doseUnit,
					doseTiming: medication.sig.doseTiming,
					doseOther: medication.sig.doseOther,
					duration: medication.sig.duration,

					quantity: medication.sig.quantity,
					quantityUnit: medication.sig.quantityUnit,

					pharmacyName: medication.pharmacy?.name,
					pharmacyAddress: medication.pharmacy?.address1,
					pharmacyCity: medication.pharmacy?.city,
					pharmacyState: medication.pharmacy?.state,
					pharmacyZip: medication.pharmacy?.zip,
					pharmacyPhone: medication.pharmacy?.phone,

					providerFirstName: medication.provider.firstName,
					provideLastname: medication.provider.lastName,

					startDate: medication.StartDate ? new Date(medication.StartDate) : "",
					stopDate: medication.StopDate ? new Date(medication.StopDate) : "",
				}
			})
		})
		.catch((error: AxiosError<{ additionalInfo: string }>) => {
      console.log(error);
			return null;
		});
  }

  getRcopiaIntegrationPatientDetails = async (parameters: TGetRcopiaIntegrationPatientsRequest): Promise<TGetRcopiaIntegrationPatientsResponse[]> => {
    return await this.post(configData.POST_RCOPIA_INTEGRATION_MAPPING_SEARCH, parameters)
      .then(res => {
        return res.data;
      })
      .catch((error: any) => {
        console.log(error);
        return GetErrorsInfoFromException(error);
      });
  }
}