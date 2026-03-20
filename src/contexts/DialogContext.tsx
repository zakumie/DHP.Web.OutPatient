import React, { createContext, useContext, useRef, useState, ReactNode } from 'react';

type Validator = () => boolean | Promise<boolean>;
type Saver = () => Promise<any>;

interface DialogContextType {
    register: (id: string, validator?: Validator, saver?: Saver) => void;
    unregister: (id: string) => void;
    triggerSave: () => Promise<boolean|any>;
    isSaving: boolean;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const useDialogContext = () => {
    const ctx = useContext(DialogContext);
    if (!ctx) throw new Error('useSaveContext must be used inside DialogProvider');
    return ctx;
};

export const DialogProvider = ({ children }: { children: ReactNode }) => {
    const registry = useRef<Map<string, { validator?: Validator; saver?: Saver }>>(new Map());
    const [isSaving, setIsSaving] = useState(false);

    const register = (id: string, validator?: Validator, saver?: Saver) => {
        registry.current.set(id, { validator, saver });
    };
    const unregister = (id: string) => {
        registry.current.delete(id);
    };

    const triggerSave = async (): Promise<any> => {
        setIsSaving(true);

        const entries = Array.from(registry.current.entries());
        for(let i = 0; i < entries.length; i++) {
            const [_, { validator }] = entries[i];
            if(validator && !(await validator())) {
                setIsSaving(false);
                return false;
            }
        }

        let result: Record<string, any> = {};
        for(let i = 0; i < entries.length; i++) {
            const [key, { saver }] = entries[i];
            if(saver) {
                const r = await saver();
                result[key] = r;
            }
        }

        setIsSaving(false);
        return result;
    };

    return (
        <DialogContext.Provider value={{ register, unregister, triggerSave, isSaving }}>
            {children}
        </DialogContext.Provider>
    );
};
