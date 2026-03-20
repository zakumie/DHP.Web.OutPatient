import { useService } from "contexts/ServicesContext";
import { useMultiState } from "hooks/useMultiState";
import { useCallback, useEffect } from "react";
import PersonService, { PersonModel } from "services/PersonService";

interface State {
  patient?: PersonModel;
  isLoading: boolean;
  error?: string;
}

const initialState: State = {
  isLoading: false,
};

export function useFetchPatient(patientId?: string) {
  const [state, setState] = useMultiState(initialState);
  const personService = useService(PersonService);

  const fetch = useCallback(async (id: string) => {
    setState('isLoading', true);
    try {
      return (await personService.getPatientDetail(id)).data;
    } catch (error) {
      if (error instanceof Error) {
        setState('error', error.message);
      }
    } finally {
      setState('isLoading', false);
    }
  }, [personService, setState]);
  
  const refetch = useCallback(async (id = state.patient?.id) => {
    if (!id) return;
    const result = await fetch(id);
    setState('patient', result);
  }, [setState, fetch, state.patient?.id]);

  useEffect(() => {
    let skip = false;
    (async () => {
      if (!patientId) {
        setState('patient', undefined);
        return;
      }
      const result = await fetch(patientId);
      if (skip) return;
      setState('patient', result);
    })();

    return () => {
      skip = false;
    };
  }, [patientId, setState, fetch]);

  const { patient, isLoading, error } = state;
  return [patient, { isLoading, error, refetch }] as const;
}
