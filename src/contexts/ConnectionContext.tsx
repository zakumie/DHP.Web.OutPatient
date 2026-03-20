import { HubConnection } from "@microsoft/signalr";
import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { useService } from "./ServicesContext";
import BackgroundJobService from "services/BackgroundJobService";

interface ConnectionContextProps {
    addConnection: (id: string, events: Record<string, (message: any) => any>) => void;
    deleteConnection: (id: string) => void;
    getConnectionByConnectionId: (id: string) => HubConnection | null;
    getConnectionStatusByConnectionId: (id: string) => boolean | null;
    updateConnectionStatusByConnectionId: (id: string, newConnectionStatus: boolean) => void;
}

export const ConnectionContext = createContext<ConnectionContextProps | undefined>(undefined);

export const ConnectionProvider: React.FC = ({ children }) => {

    const [connections, setConnections] = useState<Record<string, HubConnection>>({});
    const connectionsRef = useRef(connections)
    const [connectionStatus, setConnectionStatus] = useState<Record<string, boolean>>({});
    const aiService = useService(BackgroundJobService)

    useEffect(() => {
        connectionsRef.current = connections
    }, [connections])

    useEffect(() => {
        return () => {
            Object.values(connectionsRef.current).forEach(async (connection) => await connection.stop())
            setConnections({})
            setConnectionStatus({})
        }
    }, [])

    const addConnection = useCallback(async (id: string, events: Record<string, (message: any) => any>) => {
        if (id in connectionsRef.current) {
            return
        }
        const newConnection = aiService.BuildConnection()
        newConnection.start().then(() => {
            Object.entries(events).forEach(([eventKey, eventHandler]) => {
                newConnection.on(eventKey, (message) => {
                    setConnectionStatus(prevConnectionsStatus => ({
                        ...prevConnectionsStatus,
                        [id]: false
                    }))
                    eventHandler(message)                
                })
            })
        })
        setConnections(prevConnections => {
            const newConnections = {
                ...prevConnections,
                [id]: newConnection
            }
            return newConnections;
        })
        setConnectionStatus(prevConnectionsStatus => ({
            ...prevConnectionsStatus,
            [id]: false
        }))
    }, [aiService])

    const deleteConnection = useCallback(async (id: string) => {
        if (!(id in connections)) {
            return;
        }
        if (connectionStatus[id] === true) {
            return;
        }
        await connections[id].stop();
        setConnections(currentConnections => {
            const { [id]: removedConnection, ...remainingConnections } = currentConnections;
            return remainingConnections;
        })
        setConnectionStatus(currentConnectionStatuses => {
            const { [id]: removedConnectionStatus, ...remainingConnectionStatuses } = currentConnectionStatuses;
            return remainingConnectionStatuses;
        })
    }, [connections, connectionStatus])

    const getConnectionByConnectionId = useCallback((id: string) => {
        if (id in connections) {
            return connections[id];
        }
        return null;
    }, [connections])

    const getConnectionStatusByConnectionId = useCallback((id: string) => {
        if (id in connectionStatus) {
            return connectionStatus[id];
        }
        return null;
    }, [connectionStatus])

    const updateConnectionStatusByConnectionId = useCallback((id: string, newConnectionStatus: boolean) => {
        setConnectionStatus(prevConnectionStatus => ({
            ...prevConnectionStatus,
            [id]: newConnectionStatus
        }))
    }, [])

    return (
        <ConnectionContext.Provider value={{addConnection, deleteConnection, getConnectionByConnectionId, getConnectionStatusByConnectionId, updateConnectionStatusByConnectionId}}>
            {children}
        </ConnectionContext.Provider>
    )

}