import React, { createContext, useState, useEffect, ReactNode } from "react";
import UserService from "../services/UserService";

// create context
const PermissionContext = createContext<string[] | undefined>(undefined);

const PermissionContextProvider = (props: { children: ReactNode }) => {
    const [permissions, setPermissions] = useState<string[] | undefined>(undefined);
    const userService = new UserService();  

useEffect(() => {
    const GetPermissions = async () => {
        var permissionResponse = [];
        permissionResponse = await userService.GetUserPermissions();
        setPermissions(permissionResponse);
    }
    GetPermissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])

  return (
    // the Provider gives access to the context to its children
    <PermissionContext.Provider value={permissions}>
      {props.children}
    </PermissionContext.Provider>
  );
};

export { PermissionContext, PermissionContextProvider };