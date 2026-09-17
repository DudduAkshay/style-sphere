import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthBack } from '../../components/auth/AuthBack'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { CUSTOMER_DEMO_EMAIL, DEMO_PASSWORD, DESIGNER_DEMO_EMAIL } from '../../constants'
import { AuthService } from '../../services/authService'
import { PersonaService } from '../../services/personaService'
import { useUiStore } from '../../stores/uiStore'

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const portal = params.get('portal')
  const pushToast = useUiStore((state) => state.pushToast)
  const [email, setEmail] = useState(portal === 'designer' ? DESIGNER_DEMO_EMAIL : CUSTOMER_DEMO_EMAIL)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function enter(targetEmail: string, targetPassword: string) {
    const user = await AuthService.login(targetEmail, targetPassword)
    pushToast(`Welcome back, ${user.name.split(' ')[0]}`, 'success')
    navigate(PersonaService.startPath(user), { replace: true, state: { fromLogin: true } })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await enter(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  async function demo(target: 'customer' | 'designer') {
    setEmail(target === 'customer' ? CUSTOMER_DEMO_EMAIL : DESIGNER_DEMO_EMAIL)
    setPassword(DEMO_PASSWORD)
    setLoading(true)
    setError(null)
    try {
      await enter(
        target === 'customer' ? CUSTOMER_DEMO_EMAIL : DESIGNER_DEMO_EMAIL,
        DEMO_PASSWORD,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <AuthBack to="/" label="Back to welcome" />
      <h1 className="font-display text-3xl">Sign in</h1>
      <p className="mt-1 text-sm text-muted">
        {portal === 'designer'
          ? 'Fashion Designer Portal — use the designer demo account for the hackathon walkthrough.'
          : 'Customer Portal — book chat, voice, and video consultations.'}
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field label="Email">
          <TextInput
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label="Password">
          <TextInput
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" fullWidth loading={loading}>
          Sign in
        </Button>
      </form>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="soft" onClick={() => void demo('customer')} disabled={loading}>
          Demo customer
        </Button>
        <Button variant="secondary" onClick={() => void demo('designer')} disabled={loading}>
          Demo designer
        </Button>
      </div>
      <p className="mt-5 text-center text-sm text-muted">
        New here?{' '}
        <Link to="/signup" className="font-medium text-lavender">
          Create an account
        </Link>
      </p>
    </Card>
  )
}
