import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { MotionConfig } from 'motion/react'
import { StoreProvider } from '@/features/cart/store'
import { supabase } from '@/lib/supabase'
import { AppLayout } from '@/layouts/AppLayout'
import { Auth } from '@/pages/Auth'
import { Cart } from '@/pages/Cart'
import { Discovery } from '@/pages/Discovery'
import { Orders } from '@/pages/Orders'
import { Profile } from '@/pages/Profile'
import { Restaurant, RestaurantItem } from '@/pages/Restaurant'
import { RolePreview } from '@/pages/RolePreview'
import { RestaurantWorkspace } from '@/pages/RestaurantWorkspace'
import { CourierWorkspace } from '@/pages/CourierWorkspace'
import { PhoneFrame } from '@/layouts/PhoneFrame'
import { Splash, Welcome } from '@/pages/Welcome'
function Screens() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null | undefined>(() => (supabase ? undefined : null))
  const [starting, setStarting] = useState(() => pathname === '/' ||
    (pathname === '/welcome' && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload'))
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!starting) return
    const timer = window.setTimeout(() => {
      navigate('/welcome', { replace: true })
      setStarting(false)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [navigate, starting])
  useEffect(() => { window.scrollTo(0, 0); document.querySelector('.phone-scroll')?.scrollTo(0, 0) }, [pathname])
  if (starting || session === undefined) return <Splash />
  if (pathname === '/welcome') return <Welcome />
  return <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<Navigate to="/restaurant" replace />} />
      <Route path="auth" element={session ? <Navigate to="/restaurant" replace /> : <Auth />} />
      <Route path="signin" element={session ? <Navigate to="/restaurant" replace /> : <Auth initialMode="signin" />} />
      <Route path="signup" element={session ? <Navigate to="/restaurant" replace /> : <Auth initialMode="signup" />} />
      <Route path="customer" element={<Navigate to="/restaurant" replace />} />
      <Route path="restaurant" element={session ? <RestaurantWorkspace /> : <Navigate to="/signin" replace />} />
      <Route path="courier" element={<CourierWorkspace />} />
      <Route path="preview/restaurant" element={<Navigate to="/restaurant" replace />} />
      <Route path="preview/courier" element={<Navigate to="/courier" replace />} />
      <Route path="explore" element={<Discovery />} />
      <Route path="restaurants/:id" element={<Restaurant />} />
      <Route path="restaurants/:id/items/:itemIndex" element={<RestaurantItem />} />
      <Route path="cart" element={<Cart />} />
      <Route path="checkout" element={<Cart checkout />} />
      <Route path="orders" element={<Orders />} />
      <Route path="orders/:id" element={<Orders detail />} />
      <Route path="profile" element={<Profile />} />
      <Route path="preview/:role" element={<RolePreview />} />
    </Route>
    <Route path="*" element={<Navigate to="/restaurant" replace />} />
  </Routes>
}
export function App() {
  return <StoreProvider><MotionConfig reducedMotion="user"><PhoneFrame><Screens /></PhoneFrame></MotionConfig></StoreProvider>
}