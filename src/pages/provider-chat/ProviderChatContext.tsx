import React, { createContext, useContext, useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { providerChatService } from "../../services/ProviderChatService";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { KeyValuePair } from "services/AdministrationService";
import { messagingHelper } from "views/messaging/MessagingHelper";
import { chatProviderItemId } from "constants/globalConstants";

type ProviderChatContextType = {
    signalRconnection: signalR.HubConnection | null;
    hasAssignInboxFunction: boolean;
};

const ProviderChatContext = createContext<ProviderChatContextType | undefined>(undefined);

export const ProviderChatConnectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const menuStructureSelector = useSelector((state: RootState) => state.auth.menuStructure);
    const [signalRconnection, setConnection] = useState<signalR.HubConnection | null>(null);
    const hasAssignInboxFunction = messagingHelper.getAssignFunction(chatProviderItemId, menuStructureSelector);
    useEffect(() => {
        if (signalRconnection?.state === signalR.HubConnectionState.Connected || !user) return;

        const conn = providerChatService.buildConnection();
        setConnection(conn);
        conn
            .start()
            .then(
                () => {
                    conn.invoke(
                        "InitializeContext",
                        user?.organizationpairs.map((x: KeyValuePair) => x.key)
                    );
                    console.log("SignalR connected!")
                    // Reconnection
                    conn.onreconnected(async () => {
                        try {
                            await conn.invoke(
                                "InitializeContext",
                                user?.organizationpairs.map((x: KeyValuePair) => x.key)
                            );
                        } catch (err) {
                            console.error("Error restoring context:", err);
                        }
                    });
                }
            )
            .catch((err) => console.error("SignalR start error:", err));

        return () => {
            conn.stop().then(() => console.log("SignalR stopped!"));
        };
    }, [user]);

    return (
        <ProviderChatContext.Provider value={{ signalRconnection, hasAssignInboxFunction }}>
            {children}
        </ProviderChatContext.Provider>
    );
};

export const useProviderChatContext = () => {
    const ctx = useContext(ProviderChatContext);
    if (!ctx) {
        throw new Error("useProviderChatContext must be used inside ProviderChatConnectionProvider");
    }
    return ctx;
};
