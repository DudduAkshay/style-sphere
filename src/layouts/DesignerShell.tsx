import { Outlet } from 'react-router-dom'
import { IncomingCallListener } from '../components/calls/IncomingCallListener'
import { IncomingRequestListener } from '../components/calls/IncomingRequestListener'
import { DesignerNav } from '../components/nav/DesignerNav'

export function DesignerShell() {
  return (
    <div className="min-h-dvh bg-ivory md:flex">
      <DesignerNav />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-nav md:max-w-none md:px-8 md:py-8 lg:max-w-5xl">
        <Outlet />
      </main>
      <IncomingCallListener />
      <IncomingRequestListener />
    </div>
  )
}
