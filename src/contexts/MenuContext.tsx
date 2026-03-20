import { createContext, useState, useEffect, ReactNode } from "react";
import { useSelector } from "react-redux";
import { setMenuStructure } from "../actions/authActions";
import { IMenuItem } from "../helpers/MenuHelper";
import { RootState } from "../reducers";
import UserService from "../services/UserService";
import store from "../store";

// create context
const MenuContext = createContext<IMenuItem[] | undefined>(undefined);

const MenuContextProvider = (props: { children: ReactNode }) => {
    const [menu, setMenu] = useState<IMenuItem[] | undefined>(undefined);
    const menuStructureSelector = useSelector((state: RootState) => state.auth.menuStructure);
    const userService = new UserService();  

useEffect(() => {
    const GetMenuData = async () => {
        var menuResponse = [];
        if (menuStructureSelector.length > 0) {
            menuResponse = menuStructureSelector;
        }
        else {
            menuResponse = await userService.GetMenu();
            store.dispatch(setMenuStructure(menuResponse));
        }
        setMenu(menuResponse);
    }
    GetMenuData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])

  return (
    // the Provider gives access to the context to its children
    <MenuContext.Provider value={menu}>
      {props.children}
    </MenuContext.Provider>
  );
};

export { MenuContext, MenuContextProvider };