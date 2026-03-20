import { IMacro } from '../services/UserService';

export const prioritizeMacrosByLevel = (macros: IMacro[]): IMacro[] => {
  // prioritize by macro level
  const result: Record<string, IMacro> = {};
  const levels: Record<'PRODUCT' | 'ORGANIZATION' | 'PROVIDER', number> = {
    PROVIDER: 3,
    ORGANIZATION: 2,
    PRODUCT: 1
  }

  for (const macro of macros) {
    const { macroKey, macroLevel } = macro;
    if (!result[macroKey] || levels[macroLevel] > levels[result[macroKey].macroLevel]) {
      result[macroKey] = macro;
    }
  }
  return Object.values(result);
}

export const formMacrosLibraryObject = (macros: IMacro[]): Record<string, string> => {
  // form the library object
  const result: Record<string, string> = {};
  for (const macro of macros) {
      const macroKey = macro.macroKey.toLowerCase();
      result[macroKey] = macro.macroValue;
  }
  return result;
}