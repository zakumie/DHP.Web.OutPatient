import { t } from "i18next";
import { PersonModel } from 'services/PersonService';
import { Address } from "services/Models";

export type THIEPatiewntDataError = {
    code: string
    description: string
}

enum EAddressType {
    Home = 6,
    Work = 7,
    Billing = 8,
    Mailing = 9,
    LegalMailing = 1576,
    Previous = 1577
}

type PriorityMap = { get<T extends EAddressType>(status: T): number };

const priorityMap = new Map([
    [EAddressType.Previous, 1],
    [EAddressType.Home, 2],
    [EAddressType.Billing, 3],
    [EAddressType.Mailing, 4],
    [EAddressType.LegalMailing, 5],
    [EAddressType.Work, 6],
]) as PriorityMap;

export const isPatientNameValid = (patient:PersonModel):boolean => {
    return Boolean(patient.firstname && patient.lastname);
}
export const isPatientDOBValid = (patient:PersonModel):boolean => {
    return Boolean(patient.dob);
}
export const isPatientGenderValid = (patient:PersonModel):boolean => {
    return Boolean(patient.admingenderrefid);
}
export const isPatientAddressValid = (patient:PersonModel):boolean => {
    if(!patient.addressModels || !patient.addressModels.length) return false;
    const sortedAddresses:Address[] = [...patient.addressModels].sort((a,b) => {
        return priorityMap.get(a.addrTypeRefId) - priorityMap.get(b.addrTypeRefId);
    });
    let validAddresses: Address[] = [];
    for(let address of sortedAddresses) {
        if(address.state && address.city && address.street1 && address.zip) validAddresses.push(address)
    }
    return Boolean(validAddresses.length);
}

export const validatePatientData = (patient:PersonModel):THIEPatiewntDataError[] => {
    let errors = [];
    if(!isPatientNameValid(patient)) errors.push({code: 'name', description: t('healthgorilla.messages.gethiedatanameerror')});
    if(!isPatientDOBValid(patient)) errors.push({code: 'dob', description: t('healthgorilla.messages.gethiedatadoberror')});
    if(!isPatientGenderValid(patient)) errors.push({code: 'gender', description: t('healthgorilla.messages.gethiedatagendererror')});
    if(!isPatientAddressValid(patient)) errors.push({code: 'address', description: t('healthgorilla.messages.gethiedataaddresserror')});

    return errors
}