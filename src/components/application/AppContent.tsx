import { Suspense, useEffect, useState, lazy, memo } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer , CSpinner } from '@coreui/react-pro'
import Page404 from '../../pages/generic/Page404'
import { IMenuItemRoute, IMenuItem, FillRoutesFromMenuItem, IsSPAModeEnabled } from '../../helpers/MenuHelper'
import { useSelector } from 'react-redux'
import { RootState } from '../../reducers'
import { useGlobalContext } from '../../hooks/useCustomContexts'
import PatientPage from '../../pages/patient/PatientPage'

const AppContent = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const claims = user?.claims;
  const [menu, setMenu] = useState<IMenuItemRoute[]>([]);
  const globalInfo = useGlobalContext()
  const Home = lazy(() => import('../../pages/Home'));
  const Profile = lazy(() => import("../../pages/account/Profile"));
    
    useEffect(() => {
        async function GetMenuData() {
            var routes: IMenuItemRoute[] = [];
            if (globalInfo && globalInfo.MenuStructure) {
                globalInfo.MenuStructure.forEach((menuItem: IMenuItem) => {
                  FillRoutesFromMenuItem(routes,menuItem); 
                });
                setMenu(routes);
            }
        }
        if(globalInfo){
          GetMenuData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[globalInfo])

  return (
    <CContainer fluid>
      <Suspense fallback={<CSpinner color="primary" variant="grow"/>}>
        <Routes>
          <Route path='/' element={IsSPAModeEnabled(claims) ? (<></>) : <Home/> } ></Route>   
          {menu.map((route: IMenuItemRoute, idx) => {
            return IsSPAModeEnabled(claims) ? null : (
              route.element && (
                <Route                 
                  key={idx}
                  path={route.path}
                  element={<Suspense fallback={<CSpinner color="primary" variant="grow"/>}><route.element /></Suspense>}
                />
              )
            )
          })}
          { (IsSPAModeEnabled(claims)) 
            ? null 
            :  
            <>
              <Route path='account/Profile' element={<Profile/>} />
              <Route path="patient/Chart/:id/:orgId/" element={<PatientPage openedTab={1} />} />
              <Route path="patient/PatientProfile/:id/:orgId/" element={<PatientPage openedTab={2} />} />
            </>  }          
          <Route path='*' element={IsSPAModeEnabled(claims) ? (<Navigate replace to="/" />) : (<Page404 />)} ></Route>
        </Routes>
      </Suspense>
    </CContainer>
  )
}

export default memo(AppContent)
