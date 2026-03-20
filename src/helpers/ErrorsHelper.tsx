import { STATUS_UNAUTHORIZED, STATUS_UNPROCCESABLE_ENTITY } from "constants/httpStatusCodes";
import { IdentityResult } from "services/AdministrationService";
import { logout } from "./LoginHelper";

export type IdentityError = {
  code?: string;
  description: string;
}

export type GenericResult = {
  succeeded: boolean,
  entityid?: string,
  errors: IdentityError[]
}

export interface ValidationResult {
  errors: IdentityError[],
  warnings: IdentityError[]
}

export const getValidationResultDefault = (): ValidationResult => ({ errors: [], warnings: [] });

export function GetErrorsInfoFromException(error: any): IdentityResult {
  let identityError: IdentityResult = { succeeded: false, errors: [] }
  switch (error.response?.status) {
    case STATUS_UNPROCCESABLE_ENTITY: return error.response?.data;
    case STATUS_UNAUTHORIZED: logout(); break;
    default: 
      if (error.response?.data.errors) {
        Object.values(error.response?.data.errors).forEach((element: any) => {
          identityError.errors.push({ code: error.code?.toString(), description: element });
        });
      }
      else {
        identityError.errors.push({ code: error.code?.toString(), description: error.message });
      }
  }
  return identityError;
}

export function isIdentityError(obj: unknown): obj is IdentityError {
  return obj !== null && typeof obj === 'object' && typeof (obj as IdentityError).description === 'string';
}

export function isFailedResult(obj: unknown): obj is GenericResult & { succeeded: false } {
  return obj !== null && typeof obj === 'object' &&
    (obj as GenericResult).succeeded === false &&
    Array.isArray((obj as GenericResult).errors);
}