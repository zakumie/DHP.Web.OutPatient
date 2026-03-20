import configData from './endpoints.json'
import CommonApi from './CommonApi'
import { AxiosError } from 'axios';
import { KeyValuePair } from './AdministrationService';
import { InsuranceCommunicationType } from 'constants/enums';
import { InsuranceEligibilityHistory } from './InsuranceVerificationService';

export interface PersonModel {
    id: string;
    persontyperefid: number | null;
    patientmrn: number | null;
    firstname: string;
    lastname: string;
    middlename: string | null;
    userid: string | null;
    dob: string;
    dod: string | null;
    ssn: string | null;
    admingenderrefid: number;
    preferredcommrefid: number;
    prefixrefid: number | null;
    suffixrefid: number | null;
    preferredname: string | null;
    previousname: string | null;
    mothermaidenname: string | null;
    genderatbirthrefid: number | null;
    genderidentityrefid: number | null;
    sexualorientationrefid: number | null;
    racerefid: number | null;
    ethnicityrefid: number | null;
    maritalstatusrefid: number | null;
    employmentstatusrefid: number | null;
    millitarystatusrefid: number | null;
    languagepreferredrefid: number | null;
    languageproficiencyrefid: number | null;
    languagetranslator: boolean | null;
    pcpname: string | null;
    pcpphonenumber: string | null;
    datasource: string | null;
    dataSourceid: string | null;
    isactive: boolean | null;
    createddate: string;
    createdby: string | null;
    updateddate: string | null;
    updatedby: string | null;
    photourl: string | null;
    imagetype: string | null;
    pcpnpi: string | null;
    admingender: string | null;
    organizationname: string | null;
    organizationpair: { [key: string]: string; } | null;
    ccmConsentStatusRefId: number | null;
    healthGorillaId: string | null;
    aaristaHealthGorillaId: string | null;
    isHospice: boolean | null;

    // TODO: Create apropriate types
    addressModels: any[];
    communicationModels: any[];
    personIdCardModels: any[];
    personContactModels: any[];
    insuranceModels: any[];
}

export interface Person extends NameInfo {
    id: string,
    patientmrn: number,
    middlename: string,
    dob: Date,
    dod: Date | null,
    admingender: string,
    pcpname?: string | null,
    organizationpair: KeyValuePair
}

export interface NameInfo {
    firstname: string,
    lastname: string,
}

export type PersonSearchResult = {
    id: string,
    patientmrn: number,
    firstname: string,
    lastname: string,
    middlename: string,
    dob: Date,
    admingender: string,
    organizationpair: KeyValuePair,
    recentadmitdate: Date | null,
    recentdischargedate: Date | null
}


export type PatientRequest = {
    firstname?: string | null,
    lastname?: string | null,
    middlename?: string | null,
    dob?: Date | null,
    admissiondate?: Date | null
    gender?: string | null,
    ssn?: string | null,
}

export type SearchError = {
    code?: string,
    description: string
}

export type PersonDedupResult = {
    patient: Person,
    score: number, 
    admissionDate?: Date,
    phone?: string,
    zipcode?: string,
    email?: string
}

export type PatientCoreResult = {
    succeeded: boolean,
    id: string,
    potentialmatches: PersonDedupResult[]
}

export type PatientIDCard = {
    createdBy?: string,
    createdDate: Date,
    id: string,
    idCardTypeRefId: number,
    idIssurer?: string,
    idNumber: string,
    imageType?: string,
    personId: string,
    description: string,
    photoUrl: string | null,
    updatedBy?: string,
    updatedDate?: string,
}

export interface ExternalPatient {
    patientId: number;
    firstname: string;
    lastname: string;
    gender: string;
    dob: string;
    ompId: number;
    imported: boolean;
    facId: number;
    orgUuid: string;
    dataSource: string;
}

export interface ImportResult {
    success: boolean;
    error_message: string;
}

export interface IPatientCodeStatus {
    patientId: string,
    dataSource: string,
    dataSourceId: number,
    code: string,
    consent: string,
    status: 'active' | 'discontinued' | 'deleted',
    recordedBy: string,
    recordedDate: Date,
    revisedBy: string | null,
    revisedDate: Date | null,
    discontinuedBy: string | null,
    discontinuedDate: Date | null
}

export type PersonInsurance = {
    addressModels: AddressModel[];
    communicationModels: InsuranceCommunicationModel[];
    id: string;
    personId: string;
    insuranceTypeRefId: number;
    insuranceType: string;
    insuranceName: string;
    groupNumber?: string | null;
    policyNumber: string;
    effectiveDate: string;
    endDate?: string | null;
    expirationDate?: string | null;
    rxBin?: string | null;
    relToInsuredRefId: number;
    relToInsuredPersonId?: string | null;
    dataSource?: string | null;
    payerTypeRefId?: number | null;
    payerType?: string | null;
    payerCode?: string | null;
    payerName?: string | null;
    relToPolicyHolderRefId?: number | null;
    policyHolderFirstName?: string | null;
    policyHolderLastName?: string | null;
    policyHolderMiddleName?: string | null;
    policyHolderDOB?: string | null;
    policyHolderGender?: string | null;
    priorAuthorization?: string | null;
    insuranceOrgId?: string | null;
    insuranceOrgName?: string | null;
    insuranceEligibilityHistories?: InsuranceEligibilityHistory[]
}

export type AddressModel = {
    id: number;
    personId?: string | null;
    insuranceId?: string | null;
    orgId?: string | null;
    addrTypeRefId: number;
    dataSource?: string | null;
    street1: string;
    street2?: string | null;
    city: string;
    state: string;
    zip: string;
    zip4?: string | null;
    sentToRcopia?: boolean | null;
}

export interface CommunicationModel  {
    id: number;
    personId?: string | null;
    insuranceId?: string | null;
    orgId?: string | null;
    dataSource?: string | null;
    commValue: string;
    isPreferredComm?: boolean | null;
}

export interface InsuranceCommunicationModel extends CommunicationModel {
    commTypeRefId: InsuranceCommunicationType;
}

export default class PersonService extends CommonApi {

    SearchPatients = async (patientReq: PatientRequest): Promise<PersonSearchResult[]> => {
      return await this.post(`${configData.GET_PATIENTS_LIST}`, patientReq)
        .then(response => {   
          return response.data;
        })
        .catch((error: AxiosError<{ additionalInfo: string }>) => {
          return null;
        });
    }

    saveIDCard = (model: any) => {
        return this.post(configData.SAVE_IDCARD, model)
    }
    getIDCardsByPerson = async (id: string): Promise<PatientIDCard[]> => {
        return await this.get(`${configData.GET_IDCARDS}/${id}`)
            .then(response => {
                return response.data
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    getIDPhoto = async (id: string) => {
        return await this.getWithBlob(`${configData.GET_IDPHOTO}/${id}`)
            .then(response => {
                return response.data
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    deleteIDCard = async (id: string) => {
        return await this.delete(`${configData.DELETE_IDCARD}/${id}`)
            .then(response => {
                return response.data
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    updateIDCard = (model: any) => {
        return this.put(configData.UPDATE_IDCARD, model)
    }

    getPatients = (filter: any) => {
        return this.post(configData.GET_PATIENTS_LIST, filter)
    }
    getReferences = () => {
        return this.get(configData.GET_REFERRENCES)
    }
    getRefRaces = () => {
        return this.get(configData.GET_REFRACES)
    }
    savePatientCore = (model: any, byPassDeduplication: boolean) => {
        return this.post(configData.SAVE_PATIENT_CORE, { patient: model , byPassDeduplication })
    }
    findMatchingPatient = (model: any) => {
        return this.post(configData.FIND_MATCHING_PATIENTS, model)
    }
    getPatientDetail = (id: string) => {
        return this.get(`${configData.GET_PATIENT_DETAIL}/${id}`)
    }
    savePerson = (model: any) => {
        return this.post(configData.SAVE_PERSON, model)
    }
    getPatientValidAddresses = async (id: string) => {
        return await this.get(`${configData.GET_PATIENT_VALID_ADDRESSES}/${id}`)
            .then(response => {
                return response.data
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    updatePatientRaces = (personId:string,personRaces: any) => {
        return this.post(`${configData.UPDATE_PATIENT_RACES}/${personId}`, personRaces)
    }
    saveAddress = (model: any) => {
        return this.post(configData.SAVE_ADDRESS, model)
    }
    deleteAddress = (id: string) => {
        return this.delete(`${configData.DELETE_ADDRESS}/${id}`)
    }
    getAddressByPerson = (id: string) => {
        return this.get(`${configData.GET_ADDRESS_BY_PERSON}/${id}`)
    }
    saveCommunication = (model: any) => {
        return this.post(configData.SAVE_COMMUNICATION, model)
    }
    deleteCommunication = (id: any) => {
        return this.delete(`${configData.DELETE_COMMUNICATION}/${id}`)
    }
    getCommunicationByPerson = (id: string) => {
        return this.get(`${configData.GET_COMMUNICATION_BY_PERSON}/${id}`)
    }
    saveContact = (model: any) => {
        return this.post(configData.SAVE_CONTACT, model)
    }
    deleteContact = (id: string) => {
        return this.delete(`${configData.DELETE_CONTACT}/${id}`)
    }
    getContactByPerson = (id: string) => {
        return this.get(`${configData.GET_CONTACT_BY_PERSON}/${id}`)
    }
    saveInsurance = (model: any) => {
        var url = model.id === undefined ? configData.ADD_INSURANCE : configData.UPDATE_INSURANCE;
        return this.post(url, model)
    }
    
    getInsuranceByPerson = async (id: string): Promise<PersonInsurance[]> => {
        const response = await this.get(`${configData.GET_INSURANCE_BY_PERSON}/${id}`)
        return response.data;
    }

    getInsurancePolicyHolders = (id: string) => {
        return this.get(`${configData.GET_INSURANCE_POLICY_HOLDER}/${id}`)
    }

    deleteInsurance = async (id: string) => {
        return await this.delete(`${configData.DELETE_INSURANCE}/${id}`)
            .then(response => {
                return response.data
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    uploadPhoto = (item: any) => {
        return this.post(configData.PERSON_UPLOAD_PHOTO, item)
    }
    getNpiLookup = (number: string, firstName: string, lastName: string, state: string) => {
        var url = ''
        if (number !== null && number !== "" && number !== undefined) {
            url = `${url}&number=${number}`
        }
        if (firstName !== null && firstName !== "" && firstName !== undefined) {
            url = `${url}&first_name=${firstName}`
        }
        if (lastName !== null && lastName !== "" && lastName !== undefined) {
            url = `${url}&last_name=${lastName}`
        }
        if (state !== null && state !== "" && state !== undefined) {
            url = `${url}&state=${state}`
        }
        return this.get(`${configData.PCP_LOOKUP}/${url}`)
    }
    getExternalPatientsByFacility = async (orgId: string): Promise<ExternalPatient[]> => {
        return this.get(`${configData.GET_PERSON_EXTERNAL_PATIENTS_BY_FACILITY}/${orgId}`)
                   .then(response => { return response.data.data.patients.map((element: ExternalPatient) => {
                    return {
                        ...element,
                        facId: response.data.data.facId,
                        orgUuid: response.data.data.orgUuid,
                        dataSource: response.data.data.dataSource
                    }}); })
                   .catch(_ => { return null; })
    }

    postPatientImport = async (
        eventType: string, 
        patientId: number, 
        dataSource: string, 
        dataSourceFacId: number, 
        datasourceOrgUuid: string
    ): Promise<ImportResult> => {
        return this.post(configData.POST_PERSON_PATIENT_IMPORT, {
            eventType: eventType, 
            patientId: patientId, 
            dataSource: dataSource, 
            dataSourceFacId: dataSourceFacId, 
            datasourceOrgUuid: datasourceOrgUuid
        }).then((response) => {return response.data})
          .catch(error => {return error.response.data});
    }

    getIsHospicePatient = async (patientId: string) => {
        return this.get(`${configData.GET_PERSON_IS_HOSPICE_PATIENT}/${patientId}`)
                   .then((response) => {return response.data})
                   .catch(error => {return false});
    }

    postNotContractedPatients = async (patientIds: string[], notContracted: boolean) => {
        return this.post(`${configData.POST_PERSON_NOT_CONTRACTED_PATIENT}`,{
            patientIds: patientIds,
            notContracted: notContracted
        })
        .then((response) => {return response.data})
        .catch(error => {return false});
    }

    postChangeCCMConsent = async (patientId: string, ccmConsentStatusRefId: number) => {
        return this.post(`${configData.POST_CCM_CONSENTED}/${patientId}?ccmConsentStatus=${ccmConsentStatusRefId}`)
                   .then((response) => {return response.data})
                   .catch(error => {return false});
    }

    getPatientCodeStatus = async (patientId: string):Promise<IPatientCodeStatus[] | null> => {
        return this.get(`${configData.GET_PERSON_PATIENT_CODE_STATUS}/${patientId}`)
                .then((response) => {
                    return response.data
                })
                .catch(error => {
                    return null
                });
    }

    postPatientCodeStatus = async (patientId: string, codeStatuses: IPatientCodeStatus[]) => {
        return this.post(`${configData.POST_PERSON_PATIENT_CODE_STATUS}/${patientId}`, codeStatuses)
        .then((response) => {return response.data})
        .catch(error => {return false});
    }

    syncPatientCodeStatus = async (patientId: string, orgId: string): Promise<boolean> => {
        return this.post(`${configData.POST_SYNC_CODE_STATUS}/${patientId}/${orgId}`)
            .then((response) => response.data)
            .catch(error => {return false});
    }
}
