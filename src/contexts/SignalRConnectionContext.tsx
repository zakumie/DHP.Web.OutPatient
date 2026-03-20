import { HubConnection } from "@microsoft/signalr";
import { createContext, useCallback, useEffect, useState } from "react";
import { useService } from "./ServicesContext";
import BackgroundJobService from "services/BackgroundJobService";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import SignalRService from "services/SignalRService";

interface SignalRConnectionContextProps {
    connections: Record<string, HubConnection>;
    getConnectionStatusByConnectionId: (id: string) => boolean | null;
    setConnectionStatusByConnectionId: (id: string, status: boolean) => void;
}

export const SignalRConnectionContext = createContext<SignalRConnectionContextProps>({
    connections: {},
    getConnectionStatusByConnectionId: (_: string) => null,
    setConnectionStatusByConnectionId: (_: string, __: boolean) => {}
});

export const SignalRConnectionProvider: React.FC = ({ children }) => {

    const [connections, setConnections] = useState<Record<string, HubConnection>>({});
    const [connectionStatuses, setConnectionStatuses] = useState<Record<string, boolean>>({})
    const aiService = useService(BackgroundJobService)
    const signalRService = useService(SignalRService)
    const [hasAariPermission, hasAariStreamingPermission, hasSmartAPPermission, hasSmartScribePermission, hasSmartQueryFeature, hasAPGenerationPermission] = useCheckUserPermissions(["AARI", "AARI_STREAMING", "SMART_AP", "SMART_SCRIBE", "SMART_QUERY", "AP_GENERATION"])

    const getConnectionStatusByConnectionId = useCallback((id: string) => {
        if (id in connectionStatuses) {
            return connectionStatuses[id];
        }
        return null;
    }, [connectionStatuses]);

    const setConnectionStatusByConnectionId = useCallback((id: string, status: boolean) => {
        setConnectionStatuses(prevConnectionStatuses => ({
            ...prevConnectionStatuses,
            [id]: status
        }));
    }, []);


    useEffect(() => {
        // Handle Add AI Connection
        if (hasAariPermission || hasSmartAPPermission || hasSmartScribePermission || hasSmartQueryFeature || hasAPGenerationPermission) {
            const aiConnection = aiService.BuildConnection();
            aiConnection.start().then(_ => console.log("AI Connection started."))
            setConnections(prevConnections => ({
                ...prevConnections,
                "ai": aiConnection
            }))
        }
        return () => {
            if (connections['ai']) {
                connections['ai'].stop().then(_ => console.log("AI Connection stopped."))
            }
        }
    }, [aiService, hasAariPermission, hasSmartAPPermission, hasSmartScribePermission, hasSmartQueryFeature, hasAPGenerationPermission]);

    useEffect(() => {
        const signalConnection = signalRService.buildSignalRConnection();
        signalConnection.start().then(_ => console.log("SignalR Connection started."))
        setConnections(prevConnections => ({
            ...prevConnections,
            "signalR": signalConnection
        }))
        
        return () => {
            if (connections['signalR']) {
                connections['signalR'].stop().then(_ => console.log("SignalR Connection stopped."))
            }
        }
    }, [])

    return (
        <SignalRConnectionContext.Provider value={{connections, getConnectionStatusByConnectionId, setConnectionStatusByConnectionId}}>
            {children}
        </SignalRConnectionContext.Provider>
    )

}