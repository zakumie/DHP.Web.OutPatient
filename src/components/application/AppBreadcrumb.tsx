import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CBreadcrumb, CBreadcrumbItem } from '@coreui/react-pro'
import { BreadcrumbInfo, FillRoutesFromMenuItem, IMenuItem, IMenuItemRoute } from '../../helpers/MenuHelper'
import { t } from 'i18next'
import { dashboardItemId, profileItemId } from '../../constants/globalConstants'
import { useGlobalContext } from '../../hooks/useCustomContexts';
import FeedbackButton from '../../views/feedback/components/FeedbackButton';


const AppBreadcrumb = () => {
  const currentLocation = useLocation().pathname
  const [menu, setMenu] = useState<IMenuItemRoute[]>([]);
  const globalInfo = useGlobalContext();

  useEffect(() => {
    async function GetMenuData() {
      var routes: IMenuItemRoute[] = [];
      if (globalInfo && globalInfo.MenuStructure) {
        globalInfo.MenuStructure.forEach((menuItem: IMenuItem) => {
          FillRoutesFromMenuItem(routes, menuItem,false);
        });
        setMenu(routes);
      }
    }
    GetMenuData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalInfo])

  const getRouteName = (pathname: string): string | undefined => {
    if (menu) {
      const currentRoute = menu.find((route) => route.path === pathname)
      return currentRoute?.name
    }
    else {
      return undefined;
    }
  }

  const getBreadcrumbs = (location: string) => {
    const breadcrumbs: BreadcrumbInfo[] = []
    location.split('/').reduce((prev, curr, index, array) => {
      const currentPathname = `${prev}/${curr}`
      const breadcrumbName = getRouteName(currentPathname);
      if(breadcrumbName)  
      {
        breadcrumbs.push({
          pathname: currentPathname,
          name: breadcrumbName,
          active: index + 1 === array.length,
        })
      }      
      else{
        if(currentPathname.toLowerCase().replaceAll('/','') === 'accountprofile'){
          breadcrumbs.push({
            pathname: 'account/Profile',
            name: t('features.' + profileItemId),
            active: index + 1 === array.length,
          })
        }
      }
      return currentPathname
    })
    return breadcrumbs
  }

  const breadcrumbs = getBreadcrumbs(currentLocation)

  return (
    <CBreadcrumb className="m-0">
      <CBreadcrumbItem href="/">{t('features.' + dashboardItemId)??"Home"}</CBreadcrumbItem>
      {breadcrumbs.map((breadcrumb, index) => {
        return (
          <CBreadcrumbItem
            {...{ active: true }}
            key={index}
          >
            {breadcrumb.name}
          </CBreadcrumbItem>
        )
      })}
      <FeedbackButton/>
    </CBreadcrumb>
  )
}

export default React.memo(AppBreadcrumb)
