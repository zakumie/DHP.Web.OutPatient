import { TrackedInput, TrackedInputDictionary } from "./trackedInput";

export enum InputTrackerActionType {
    Initialize = 'input-tracker-initialize',
    SetDictionary = 'input-tracker-set-dictionary',
    SetSingle = 'input-tracker-set-single',
    DeleteSingle = 'input-tracker-delete-single',
    Synchronize = 'input-tracker-synchronize'
}
interface Initialize {
    type: InputTrackerActionType.Initialize,
    payload: TrackedInputDictionary
};

interface UpdateSingle {
    type: InputTrackerActionType.SetSingle
        | InputTrackerActionType.DeleteSingle,
    payload: TrackedInput
};

interface SetDictionary {
    type: InputTrackerActionType.SetDictionary,
    payload: TrackedInputDictionary
};

interface Synchronize {
    type: InputTrackerActionType.Synchronize
};

export type InputTrackerAction = 
    Initialize
    | UpdateSingle
    | SetDictionary
    | Synchronize;
