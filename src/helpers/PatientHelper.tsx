import ReferenceService, { Reference } from "../services/ReferenceService";
import { Admission } from "../services/AdmissionService";
import { getReferrenceTypeValue } from "./GlobalHelper";
import { CommunicationTypeRefId, InsuranceCommunicationType } from "constants/enums";
import { Communication } from "services/Models";
import { InsuranceCommunicationModel } from "services/PersonService";

const phoneCommunicationTypes = new Set([CommunicationTypeRefId.HomePhone, CommunicationTypeRefId.WorkPhone, CommunicationTypeRefId.MobilePhone])
const insurancePhoneCommunicationTypes = new Set([InsuranceCommunicationType.CUSTOMER_SERVICE, InsuranceCommunicationType.PREAUTHORIZATION, InsuranceCommunicationType.PROVIDER_SERVICE])

export const getStreet1 = (models: any[]) => models.length > 0 ? models[0].street1 : "";
export const getStreet2 = (models: any[]) => models.length > 0 ? models[0].street2 : "";
export const getCity = (models: any[]) => models.length > 0 ? models[0].city : "";
export const getZip = (models: any[]) => {
    if (models.length > 0) {
        const address = models[0]
        let zip = address.zip
        if (address.zip4 != null && address.zip4 !== "") {
            zip = `${zip}-${address.zip4}`
        }
        return zip
    }
    return ""
}
export const getAddressTypeText = (models: any[], references: Reference[]) => models.length > 0 ? getReferrenceTypeValue(references, models[0].addrTypeRefId) : "";
export const getAddressStateText = (models: any[], references: Reference[]) => models.length > 0 ? getReferrenceTypeValue(references, parseInt(models[0].state)) : "";

export const getEmail = (models: Communication[]) => {
    const targetModel = models.find(model => model.commTypeRefId == CommunicationTypeRefId.Email)
    return targetModel?.commValue ?? ""
}

export const getPhoneNumber = (models: Communication[]) => {
    const targetModel = models.find(model => phoneCommunicationTypes.has(model.commTypeRefId))
    return targetModel?.commValue ?? ""
}

export const getIsEmailPreferred = (models: Communication[], preferredCommRefId: number) => {
    const targetModel = models.find(model => model.commTypeRefId == CommunicationTypeRefId.Email);
    return targetModel?.commTypeRefId === preferredCommRefId;
}

export const getIsPhonePreferred = (models: Communication[], preferredCommRefId: number) => {
    const targetModel = models.find(model => phoneCommunicationTypes.has(model.commTypeRefId));
    return targetModel?.commTypeRefId === preferredCommRefId;
}

export const getEmailTypeText = (models: Communication[], references: Reference[]) => {
    const targetModel = models.find(model => model.commTypeRefId == CommunicationTypeRefId.Email);
    if (!targetModel) return "";
    return getReferrenceTypeValue(references, targetModel.commTypeRefId)
}

export const getPhoneTypeText = (models: Communication[], references: Reference[]) => {
    const targetModel = models.find(model => phoneCommunicationTypes.has(model.commTypeRefId));
    if (!targetModel) return "";
    return getReferrenceTypeValue(references, targetModel.commTypeRefId)
}

export const isValidSSN = (ssn: string | null) => ssn === null || ssn === "" || ssn.length === 9

export const checkLeave = (admission: Admission | undefined):boolean => {
    if (!admission?.leaveEffectiveDate) return false;

    const startDate = new Date(admission?.leaveEffectiveDate);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const endDate = new Date(admission.returnFromLeaveDate ?? tomorrow);
    return (
        startDate.getTime() <= today.getTime() &&
        today.getTime() < endDate.getTime()
    );
}

export const getConsentStatusReferences = async () => {
    const referenceService = new ReferenceService();
    const refs = await referenceService.GetReferencesByTypeName("CONSENT_STATUS");
    return refs;
}

export const getInsurancePhoneNumber = (models: InsuranceCommunicationModel[]) => {
    const targetModel = models.find(model => insurancePhoneCommunicationTypes.has(model.commTypeRefId))
    return targetModel?.commValue ?? ""
}

export const getInsurancePhoneTypeText = (models: InsuranceCommunicationModel[], references: Reference[]) => {
    const targetModel = models.find(model => insurancePhoneCommunicationTypes.has(model.commTypeRefId));
    if (!targetModel) return "";
    return getReferrenceTypeValue(references, targetModel.commTypeRefId)
}

export const getInsuranceEmail = (models: InsuranceCommunicationModel[]) => {
    const targetModel = models.find(model => model.commTypeRefId === InsuranceCommunicationType.EMAIL)
    return targetModel?.commValue ?? ""
}

export const getInsuranceEmailTypeText = (models: InsuranceCommunicationModel[], references: Reference[]) => {
    const targetModel = models.find(model => model.commTypeRefId === InsuranceCommunicationType.EMAIL);
    if (!targetModel) return "";
    return getReferrenceTypeValue(references, targetModel.commTypeRefId)
}