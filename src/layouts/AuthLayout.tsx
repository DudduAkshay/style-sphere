import { Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="min-h-dvh bg-ivory px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <p className="text-center font-display text-4xl text-ink">StyleSphere</p>
        <p className="mt-2 text-center text-sm text-muted">Elegant style. Personal beauty. Designed for you.</p>
        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
