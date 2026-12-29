/* eslint-disable react-refresh/only-export-components */
import { StrictMode, Suspense, lazy, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { pb } from './utils/pocketbase'
import { elementForEdmin, elementForGuest, elementForManager, elementForTeachers, elementForUser } from './utils/ListContent'
import { navlink } from './utils/ListContent'
import { ConfigProvider } from './constants/configProvider'
import { getFilteredMenu } from './routes/getFilterMenu'
import { BaseLayout } from './routes/baseLayout'
import { LoadingFull } from './routes/loadingFull'
import { ProtectedRoute } from './routes/protectedLayout'
import { renderLayout } from './routes/renderLayout'

const Theme = lazy(() => import('./components/theme/Theme.jsx')) 

const queryClient = new QueryClient()
const rule = pb?.authStore?.record?.role
const isRule = rule ? rule : 'guest'

const allowedMenu = getFilteredMenu(navlink, isRule);

const LayoutAll = () => {
  return <BaseLayout navlink={allowedMenu} role={rule} />
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<LoadingFull />}>
          <ConfigProvider>
            <Theme>
              <Routes>
                <Route path="/" element={
                  !pb?.authStore?.isValid ? ( 
                    <Navigate to="/home" replace />
                  ) : pb.authStore.record?.role === 'users' ? ( 
                    (pb.authStore.record?.status !== 'verified') ? (
                      <Navigate to="/verification" replace />
                    ) : (
                      <Navigate to="/downloads" replace /> 
                    )
                  ) : pb.authStore.record?.role === 'petugas' || 
                      pb.authStore.record?.role === 'edmin' || 
                      pb.authStore.record?.role === 'teacher' ? ( 
                    <Navigate to="/dashboard" replace /> 
                  ) : ( 
                    <Navigate to="/home" replace /> 
                  )
                }/>

                {!pb?.authStore?.isValid && renderLayout(<LayoutAll />, elementForGuest)}

                {pb?.authStore?.isValid && pb?.authStore?.record?.role === 'edmin' && (
                  <Route element={<ProtectedRoute />}>
                    {renderLayout(<LayoutAll />, elementForEdmin)}
                  </Route>
                )}

                {pb?.authStore?.isValid && pb?.authStore?.record?.role === 'petugas' && (
                  <Route element={<ProtectedRoute />}>
                    {renderLayout(<LayoutAll />, elementForManager)}
                  </Route>
                )}

                {pb?.authStore?.isValid && pb?.authStore?.record?.role === 'teacher' && (
                  <Route element={<ProtectedRoute />}>
                    {renderLayout(<LayoutAll />, elementForTeachers)}
                  </Route>
                )}

                {pb?.authStore?.isValid && pb?.authStore?.record?.role === 'users' && (
                  <Route element={<ProtectedRoute />}>
                    {renderLayout(<LayoutAll />, elementForUser)}
                  </Route>
                )}

                {/* 6. FALLBACK 404 NOT FOUND */}
                {/* <Route path="*" element={<NotFound code={'404'} text={'Not Found'} />} /> */}
              </Routes>
            </Theme>
          </ConfigProvider>
        </Suspense>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
  ,
)
