import { createContext, useContext } from 'react';

interface ITemplate {
  templateId: string;
  typeId: string;
}

const CurrentTemplateContext = createContext<ITemplate | undefined>(undefined);

export const useCurrentTemplate = (): ITemplate => {
  const ctx = useContext(CurrentTemplateContext);
  if (!ctx) {
    throw new Error('Must be used inside CurrentTemplateProvider');
  }

  return ctx;
}

export const CurrentTemplateProvider = CurrentTemplateContext.Provider;
