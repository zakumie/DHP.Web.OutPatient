import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSignalRConnection } from "./useCustomContexts";
import { onCallApi } from "../slices/onCallApi";
import { onCallSignOutApi } from "../slices/onCallSignOutApi";

/**
 * Subscribes to OnCall SignalR events and invalidates the RTK Query cache so incident lists refresh automatically.
 */
export const useOnCallSignalR = () => {
    const signalRConnection = useSignalRConnection();
    const dispatch = useDispatch();

    useEffect(() => {
        if (!signalRConnection) return;

        // Two separate handlers even though both invalidate the same tag today.
        // Kept distinct so we can add differentiated UI reactions later
        // (e.g., a notification message for auto-cutoff) without changing the subscription wiring.
        const handleIncidentUpdated = () => {
            dispatch(onCallApi.util.invalidateTags(["OnCallIncidents"]));
            dispatch(onCallSignOutApi.util.invalidateTags(["OnCallSignOuts"]));
        };

        const handleAutoCutOff = () => {
            dispatch(onCallApi.util.invalidateTags(["OnCallIncidents"]));
            dispatch(onCallSignOutApi.util.invalidateTags(["OnCallSignOuts"]));
        };

        signalRConnection.on("OnCallIncidentUpdated", handleIncidentUpdated);
        signalRConnection.on("OnCallAutoCutOff", handleAutoCutOff);

        return () => {
            signalRConnection.off("OnCallIncidentUpdated", handleIncidentUpdated);
            signalRConnection.off("OnCallAutoCutOff", handleAutoCutOff);
        };
    }, [signalRConnection, dispatch]);
};
