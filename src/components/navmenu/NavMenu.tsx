import { useState, useEffect } from 'react'
import { CSidebar, CSidebarBrand, CSidebarNav } from '@coreui/react-pro'
import { AppSidebarNav } from '../application/AppSidebarNav'
import logo from '../../assets/images/brand/alteavertical.png'
import 'simplebar/dist/simplebar.min.css'
import { brandName } from "../../helpers/GlobalHelper"
import { FillMenuStructureFromMenuItem, MenuStructureItem } from '../../helpers/MenuHelper';
import { useGlobalContext } from '../../hooks/useCustomContexts'


export const NavMenu = () => {
    const [menu, setMenu] = useState<MenuStructureItem[]>([]);
    const globalInfo = useGlobalContext();

    useEffect(() => {
        async function GetMenuData() {
            var menuStructure: MenuStructureItem[] = [];
            if (globalInfo && globalInfo.MenuStructure) {
                globalInfo.MenuStructure.forEach(menuItem => {
                    FillMenuStructureFromMenuItem(menuStructure,menuItem)
                });
                setMenu(menuStructure);
            }
        }
        GetMenuData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[globalInfo])

    return (
        <CSidebar
            position="fixed"
            narrow={false}
            unfoldable={true}
            visible={true}
        >
            <CSidebarBrand className="d-none d-md-flex logo-hs">
                <img alt='Altea' src={logo} height="42" />
                <span className='sidebar-brand-full'>{brandName}</span>
            </CSidebarBrand>
            <CSidebarNav>
                <AppSidebarNav items={menu} />
            </CSidebarNav>
        </CSidebar>
    )
}