import { Suspense, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './scss/style.scss';
import React from 'react';
import ProtectedRoute from './routes/ProtectedRoute';
import { CSpinner } from '@coreui/react-pro'
import { Provider } from 'react-redux';
import UserService from './services/UserService';
import store from './store';
import { pdfjs } from 'react-pdf';
import "pdfjs-dist/build/pdf.worker.entry";

const Login = React.lazy(() => import('./pages/account/Login'))
const Layout = React.lazy(() => import('./components/application/Layout'));

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.js',
  import.meta.url,
).toString();


function App() {
  const userService = new UserService()
  useEffect(() => {
    if (window.location.href.toLowerCase().indexOf("/login") === -1) {
      userService.loadUserFromStorage(store)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Provider store={store}>
      <BrowserRouter>
        <Suspense fallback={<CSpinner color="primary" variant="grow" />}>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="*" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>}>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
