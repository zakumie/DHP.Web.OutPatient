import { ValidationStatus } from "components/sectionTitle/SectionTitle";
import { IdentityError } from "helpers/ErrorsHelper";
import { t } from "i18next";
  
export const useSigningValidation = (
  codeMapping: Record<string, string[]>,
  validator: () => { errors: IdentityError[], warnings: IdentityError[], },
) => {  
    const getValidationStatus = (fieldName: string) : ValidationStatus|undefined  => {
    const results = validator();
    const errorCodes = new Map(results.errors.map(x => [x.code, x]));
    const warningCodes = new Map(results.warnings.map(x => [x.code, x]));

      const fieldErrors = codeMapping[fieldName] ?? [];
      if(fieldErrors.length == 0) return undefined;
  
      const errors = fieldErrors.map(x => errorCodes.get(x)?.description).filter(x => x) as string[];
      const warnings = fieldErrors
        .map(x => warningCodes.get(x)?.description)
        .filter(x => x)
        .map(x => `${t('progressnote.texts.optionaltitle')} - ${x}`);
  
      if(errors.length > 0) return { status: 'invalid', message: errors };
      if(warnings.length > 0) return { status: 'warning', message: warnings };
  
      return { status: 'valid' };
    }

    return { 
        getValidationStatus, 
    };
}