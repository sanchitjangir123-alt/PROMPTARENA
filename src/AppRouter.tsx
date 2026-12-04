import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import WelcomePage from './pages/WelcomePage'
import GatePage from './pages/GatePage'
import AppShell from './components/AppShell'

const ArenaPage = lazy(() => import('./pages/ArenaPage'))
const ModelsPage = lazy(() => import('./pages/ModelsPage'))
const CreatorStudioPage = lazy(() => import('./pages/CreatorStudioPage'))
const PlayerProfilePage = lazy(() => import('./pages/PlayerProfilePage'))
const InfiniteCore = lazy(() => import('./visual/core/InfiniteCore'))

function RouteLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#0B1020',
        color: '#F1F5FC',
        fontFamily: 'sans-serif',
        fontSize: '14px',
        letterSpacing: '0.04em',
      }}
    >
      Preparing your experience...
    </div>
  )
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/gate" element={<GatePage />} />


        <Route
          element={
            <Suspense fallback={<RouteLoading />}>
              <AppShell />
            </Suspense>
          }
        >
          <Route path="/arena" element={<ArenaPage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/studio" element={<CreatorStudioPage />} />
          <Route path="/profile" element={<PlayerProfilePage />} />
          <Route path="/infinite-core" element={<InfiniteCore />} />
        </Route>

        <Route path="*" element={<WelcomePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
