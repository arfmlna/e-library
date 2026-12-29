import { useLocalStorage } from "@/constants/useLocalStorage"
import { Music } from "lucide-react"
import { lazy, Suspense, useState } from "react"
import { Outlet, useLocation } from "react-router-dom"

const MusicPlayer = lazy(() => import('@/components/music/MusicPlayer'))
const Navbar = lazy(() => import('@/components/navbar/navbar')) 
const PWABadge = lazy(() => import('@/PWABadge'))

export const BaseLayout = ({ navlink, role }) => {
  const [showMusicPlayer, setShowMusicPlayer] = useState(false)
  const location = useLocation()
  const [showMP] = useLocalStorage('showMP', true)

  const isAuthPage = [
    '/sign-in', 
    '/sign-up', 
    '/verification', 
    '/not-found',
    '/forgot-password'
  ].includes(location.pathname) 
  || /^\/flipbook\/online\/[^/]+/.test(location.pathname)
  || /^\/flipbook\/offline\/[^/]+/.test(location.pathname)
  || /^\/reader\/online\/[^/]+/.test(location.pathname)
  || /^\/reader\/offline\/[^/]+/.test(location.pathname)

  return (
    <div className={`flex ${!role || role === 'users' ? 'flex-col' : 'flex-row'} min-h-screen w-full bg-base-100 text-base-content overflow-x-hidden`}>
      { !isAuthPage && <Navbar role={role} navlink={navlink} /> }
      <div className="flex flex-col flex-1 min-w-0">
        {!isAuthPage && <div className="h-16 w-full shrink-0 mt-5" />}
          <main>
              <Outlet /> 
          </main>
      </div>

      {(showMP && !showMusicPlayer) && (
        <button 
          onClick={() => setShowMusicPlayer(true)}
          className="fixed bottom-6 right-6 z-40 rounded-full p-2 border-4 border-black text-black dark:border-white dark:text-white shadow-2xl transition-all duration-300 hover:scale-110"
        >
          <Music size={24} strokeWidth={3} />
        </button>
      )}

      <MusicPlayer 
        isOpen={showMusicPlayer} 
        onClose={() => setShowMusicPlayer(false)} 
      />
      
      <Suspense fallback={null}>
        <PWABadge />
      </Suspense>
    </div>
  )
}