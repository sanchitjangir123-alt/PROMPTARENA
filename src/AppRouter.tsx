import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './App'
import AppShell from './components/AppShell'
import ArenaPage from './pages/ArenaPage'
import ModelsPage from './pages/ModelsPage'
import CreatorStudioPage from './pages/CreatorStudioPage'
import PlayerProfilePage from './pages/PlayerProfilePage'

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<AppShell />}>
          <Route path="/arena" element={<ArenaPage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/studio" element={<CreatorStudioPage />} />
          <Route path="/profile" element={<PlayerProfilePage />} />
        </Route>

        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
