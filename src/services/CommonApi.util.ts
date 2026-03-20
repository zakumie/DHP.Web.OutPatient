import { STATUS_UNPROCCESABLE_ENTITY, STATUS_UNAUTHORIZED } from "constants/httpStatusCodes";
import { logout } from "helpers/LoginHelper";

export interface AppError {
  code?: string;
  description: string;
}

export const getSuccess = <T>(value: T) => ({
  type: RESULT_TYPES.SUCCESS,
  success: true,
  value,
}) as { type: typeof RESULT_TYPES.SUCCESS; success: true, value: T, };

export const getError = (error: AppError) => ({
  type: RESULT_TYPES.ERROR,
  success: false,
  errors: [error],
}) as { type: typeof RESULT_TYPES.ERROR; success: false, errors: AppError[] };

export const RESULT_TYPES = {
  SUCCESS: "SUCCESS",
  ERROR: "ERROR",
} as const;

export type ResultType = typeof RESULT_TYPES[keyof typeof RESULT_TYPES];

export type Result<T> = 
| { type: typeof RESULT_TYPES.SUCCESS; success: true; value: T; }
| { type: typeof RESULT_TYPES.ERROR; success: false; errors: AppError[]; }
;
export function GetErrorsFromException(error: any) {
  let errors = [];
  switch (error.response?.status) {
    case STATUS_UNPROCCESABLE_ENTITY: return error.response?.data;
    case STATUS_UNAUTHORIZED: logout(); break;
    default: 
      if (error.response?.data.errors) {
        Object.values(error.response?.data.errors).forEach((element: any) => {
          errors.push({ code: error.code?.toString(), description: element } as AppError);
        });
      }
      else {
        errors.push({ code: error.code?.toString(), description: error.message } as AppError);
      }
  }

  return {
    type: RESULT_TYPES.ERROR,
    errors,
  }
}

export async function runAsResult<T>(promise: Promise<any>): Promise<Result<T>> {
    try {
        const response = await promise;
        return getSuccess<T>(response.data);
    } catch(exception) {
        return GetErrorsFromException(exception);
    }
}
