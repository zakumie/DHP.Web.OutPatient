import { debounce } from '../utils/invocationUtils';
import { Dispatch, MiddlewareAPI } from "redux";

const autoSave = async (store: MiddlewareAPI, saveSections: (encounterId: string) => (dispatch: Dispatch) => unknown, encounterId: string, autoSavingActionType: string) => {
  store.dispatch({type: autoSavingActionType, payload: true });

  try {
      await saveSections(encounterId)(store.dispatch);
  } finally {
      store.dispatch({ type: autoSavingActionType, payload: false });
  }
};

export const debouncedAutoSave = debounce(autoSave, 500);
