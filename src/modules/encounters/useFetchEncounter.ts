import { useService } from "contexts/ServicesContext";
import { useMultiState } from "hooks/useMultiState";
import { useCallback, useEffect } from "react";
import EncounterService, { Encounter } from "services/EncounterService";

interface State {
  encounter?: Encounter;
  isLoading: boolean;
  error?: string;
}

const initialState: State = {
  isLoading: false,
};

type UseFetchEncounterReturn = readonly [
  Encounter | undefined,
  {
    isLoading: boolean;
    error?: string;
    refetch: (id?: string) => Promise<void>;
  }
];

export function useFetchEncounter(encounterId?: string): UseFetchEncounterReturn {
  const [state, setState] = useMultiState(initialState);
  const encounterService = useService(EncounterService);

  const fetch = useCallback(async (id: string) => {
    setState('isLoading', true);
    try {
      return encounterService.GetEncounterById(id);
    } catch (error) {
      if (error instanceof Error) {
        setState('error', error.message);
      }
    } finally {
      setState('isLoading', false);
    }
  }, [encounterService, setState]);

  const refetch = useCallback(async (id = state.encounter?.encounterId) => {
    if (!id) return;
    const result = await fetch(id);
    setState('encounter', result);
  }, [setState, fetch, state.encounter?.encounterId]);

  useEffect(() => {
    let skip = false;
    (async () => {
      if (!encounterId) {
        setState('encounter', undefined);
        return;
      };
      const result = await fetch(encounterId);
      if (skip) return;
      setState('encounter', result);
    })();

    return () => {
      skip = false;
    };
  }, [encounterId, setState, fetch]);

  const { encounter, isLoading, error } = state;
  return [encounter, { isLoading, error, refetch }] as const;
}
