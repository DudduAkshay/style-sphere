import { Outlet } from 'react-router-dom'
import { CustomerNav } from '../components/nav/CustomerNav'
import { CustomerTopBar } from '../components/nav/CustomerTopBar'

export function CustomerShell() {
  return (
    <div className="min-h-dvh bg-ivory">
      <CustomerTopBar />
      <main className="mx-auto w-full max-w-lg px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-nav md:max-w-6xl md:px-8 md:pb-10 md:pt-8">
        <Outlet />
      </main>
      <CustomerNav />
    </div>
  )
}
