import { createDataTreeTyped, TreeItemElement } from 'helpers/TreeHelper';
import { cptCodeAddOnsStorageKey, cptCodesStorageKey, refModifiersStorageKey, refRacesStorageKey, referenceFunctionStorageKey, referenceStorageKey } from '../constants/globalConstants';
import { getDataFromEndpointOrLocalStorage } from '../helpers/GlobalHelper';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json'

export type Reference = {
    id: number,
    type: string,
    value: string,
    text: string,
    orderby: number | null,
    parentid: number | null,
    childrenselectiontype?: string,
    childrenmaxselection?: number | null
    treetotalselection?: number | null
}

export type OrganizationReference = {
  refid: number;
  reftype: string;
  refvalue: string;
  reftext?: string;
  reforderby?: number;
  orgid: string;
  orgname: string;
}

export type ReferenceFunctionPair = {
    referenceid: number
    functionid: string
}

export type ReferenceCarrier = {
    id: string,
    carrierId: string,
    carrierName: string,
    insuranceName: string,
    payorId: string,
    phoneNumber: string,
    address1: string,
    city: string,
    state: string,
    zip: string,
    isActive: boolean
}

export interface RefCPT {
  code: string;
  cptType: string;
  description: string;
  // nullable
  requirement: string;
  rvu: number;
  isEM: boolean | null;
  displayOption: number | null;
  codeGroup?: string;
  displayOrder?: number;
}

export type ReferenceCPT = {
  code: string;
  cptType: string;
  description: string | null;
  requirement: string | null;
  rvu: number | null;
  codeGroup: string | null;
  isEM: boolean | null;
  displayOption: number | null;
  displayOrder: number | null;
  isPrimary: boolean | null;
  billableIndependently: boolean | null;
  billableWithEM: boolean | null;
  isReporting: boolean | null;
  maxUnit: number | null;
  dateAdded: Date | null;
  dateDeleted: Date | null;
}

export type ReferenceCPTAddOn = {
  id: number;
  addOnCode: string;
  parentCode: string;
}

export interface RefCVX {
  code: string,
  shortDescription: string,
  fullVaccineName: string
}

export type RefModifier = {
  code: string;
  description: string | null;
  displayOrder: number | null;
  isActive: boolean | null;
}

export type RefCPTWithPrimary = RefCPT & {
  isPrimary?: boolean | null;
}


export type ReferenceResponse = Reference & {
    parentid?: number | null;
    childrenselectiontype?: string | null;
    childrenmaxselection?: number | null;
    treetotalselection?: number | null;
};

export default class ReferenceService extends CommonApi {

    GetReferencesByTypeName = async (typename: string, throwOnError = false): Promise<Reference[]> => {
      if(localStorage.getItem(referenceStorageKey) !== null) {
        const references: Reference[] = JSON.parse(localStorage.getItem(referenceStorageKey)!);
        if(references){
          const typeReferences = references.filter(ref => ref.type === typename);
          if(typeReferences && typeReferences.length > 0){
            return typeReferences;
          }
          else {
            /*
              When the reference type is not found or the references cannot be retrieved,
              remove the references from localStorage to force a fetch in the next to references endpoint
             */
              localStorage.removeItem(referenceStorageKey);
          }
        }
      }
        return await this.get(`${endpoints.GET_REFERENCE_BY_TYPE}/${typename}`)
          .then(response => {
            return response.data;
          })
          .catch((e) => {
            if (throwOnError) {
              throw e;
            }

            return null;
          });
    }

    GetReferenceTree = async (root: number): Promise<TreeItemElement[]> => {
      try {
        const response = await this.get(`${endpoints.GET_REFERENCE_TREE}/${root}`);
        if(response && response.data) {
            const tree = createDataTreeTyped(
                response.data as Reference[],
                (x: Reference) => x.id.toString(),
                (x: Reference) => x.value,
                (x: Reference) => x.parentid ? x.parentid.toString() : null
            );

            return tree;
        }
        return [];
      } catch (error: any) {
          throw new Error('Failed to get references', { cause: error });
      }
    }

    GetReferences = async (throwOnError = false): Promise<Reference[]> => {
      try {
          return await getDataFromEndpointOrLocalStorage<Reference>(endpoints.GET_REFERENCES,referenceStorageKey,this as CommonApi, throwOnError);
      } catch (error: any) {
          throw new Error('Failed to get references', { cause: error });
      }
    }

    GetFunctionReferences = async (): Promise<ReferenceFunctionPair[]> => {
      return await getDataFromEndpointOrLocalStorage<ReferenceFunctionPair>(endpoints.GET_FUNCTION_REFERENCE,referenceFunctionStorageKey,this as CommonApi);
    }

    // Selectable CPT codes should have displayOrder as a int value that is not null.
    GetReftCPTs = async (): Promise<RefCPT[]> => {
      const data = await getDataFromEndpointOrLocalStorage<any>(endpoints.GET_REF_CPT,cptCodesStorageKey,this as CommonApi);
      return data.filter(element => element.displayOrder);
    }

    GetAllReftCPTs = async (): Promise<RefCPT[]> => {
      return getDataFromEndpointOrLocalStorage<any>(endpoints.GET_REF_CPT,cptCodesStorageKey,this as CommonApi);
    }
    GetRefCPTWithPrimary = async (): Promise<RefCPTWithPrimary[]> => {
      const data = await getDataFromEndpointOrLocalStorage<any>(endpoints.GET_REF_CPT,cptCodesStorageKey,this as CommonApi);
      return data.filter(element => element.displayOrder);
    }

    // HardCoded CPT codes should have displayOption as a int value that is not null.
    GetReftHardcodedCPTs = async (): Promise<RefCPT[]> => {
      const data = await getDataFromEndpointOrLocalStorage<any>(endpoints.GET_REF_CPT,cptCodesStorageKey,this as CommonApi);
      return data.filter((element) => element.displayOption);
    }

    GetReftHardcodedCPTsWithPrimary = async (): Promise<RefCPTWithPrimary[]> => {
      const data = await getDataFromEndpointOrLocalStorage<any>(endpoints.GET_REF_CPT,cptCodesStorageKey,this as CommonApi);
      return data.filter((element) => element.displayOption);
    }

    // Billing Rework
    GetReferenceCPTs = async (): Promise<ReferenceCPT[]> => {
      const data = await getDataFromEndpointOrLocalStorage<ReferenceCPT>(endpoints.GET_REF_CPT, cptCodesStorageKey, this as CommonApi);
      return data;
    }

    GetReferenceCPTAddOns = async (): Promise<ReferenceCPTAddOn[]> => {
      const data = await getDataFromEndpointOrLocalStorage<ReferenceCPTAddOn>(endpoints.GET_REF_CPT_ADD_ONS, cptCodeAddOnsStorageKey, this as CommonApi);
      return data;
    }

    GetRefCarriers = async (): Promise<ReferenceCarrier[]> => {
      return await this.get(endpoints['GET_REFERENCES_MASTER_CARRIERS'])
          .then((response) => {return response.data})
          .catch(_ => {return null});
    }

    GetRefCvx = async (): Promise<RefCVX[]> => {
      return await this.get(endpoints.GET_REFERENCES_REF_CVX)
                       .then((response) => {return response.data})
                       .catch(_ => {return null}); 
    }

    GetRefModifiers = async (): Promise<RefModifier[]> => {
      return await getDataFromEndpointOrLocalStorage(endpoints.GET_REFERENCES_REF_MODIFIER, refModifiersStorageKey, this as CommonApi)
    }

    GetRefRaces = async (): Promise<RefCPT[]> => {
      return await getDataFromEndpointOrLocalStorage<any>(endpoints.GET_REFRACES,refRacesStorageKey,this as CommonApi);
    }
}