import { TrackedInputDictionary } from "./trackedInput";
import { InputTrackerAction, InputTrackerActionType } from "./inputTrackerAction";

export interface InputTrackerState {
    inputTracker: TrackedInputDictionary;
};

const initialState: TrackedInputDictionary = {};

export const inputTrackerReducer = (
    state: TrackedInputDictionary = initialState,
    action: InputTrackerAction
): TrackedInputDictionary => {
    switch(action.type) {
        case InputTrackerActionType.Initialize:
            return {
                ...action.payload
            };
        case InputTrackerActionType.SetSingle:
            return { 
                ...state,
                [action.payload.functionId]: action.payload
            }
        case InputTrackerActionType.SetDictionary: 
            return { 
                ...state,
                ...action.payload
            }
        case InputTrackerActionType.DeleteSingle:
            const newState = {...state};
            if (newState[action.payload.functionId])
                delete newState[action.payload.functionId];

            return newState;
        case InputTrackerActionType.Synchronize:
            return {
                ...state
            }
        default:
            return state;
    }
};
