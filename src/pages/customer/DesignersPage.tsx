import { Navigate, useLocation } from 'react-router-dom'

/** Legacy path — marketplace lives at /explore */
export function DesignersPage() {
  const location = useLocation()
  return <Navigate to={`/explore${location.search}`} replace />
}
