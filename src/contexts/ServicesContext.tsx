import { createContext, useContext, useMemo } from 'react';

type Constructor = new (...args: any[]) => any;

const store = new Map<Constructor, unknown>();
const ServicesContext = createContext(store);

export const useService = <TConstructor extends Constructor>(Ctor: TConstructor) => {
  const ctx = useContext(ServicesContext);
  const service = useMemo(() => {
    if (!ctx.has(Ctor)) {
      ctx.set(Ctor, new Ctor());
    }
    return ctx.get(Ctor);
  }, [ctx, Ctor]);
  return service as InstanceType<TConstructor>;
}
