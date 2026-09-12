import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { CUSTOMER_DEMO_EMAIL, DEMO_PASSWORD, DESIGNER_DEMO_EMAIL } from '../../constants'
import { AuthService } from '../../services/authService'
import { useUiStore } from '../../stores/uiStore'

export function LoginPage() {
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const [email, setEmail] = useState(CUSTOMER_DEMO_EMAIL)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const user = await AuthService.login(email, password)
      pushToast(`Welcome back, ${user.name.split(' ')[0]}`, 'success')
      navigate(user.role === 'DESIGNER' ? '/designer' : '/home', { replace: true })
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
      const user = await AuthService.login(
        target === 'customer' ? CUSTOMER_DEMO_EMAIL : DESIGNER_DEMO_EMAIL,
        DEMO_PASSWORD,
      )
      navigate(user.role === 'DESIGNER' ? '/designer' : '/home', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <h1 className="font-display text-3xl">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Sign in to continue to StyleSphere.</p>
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
          Create a customer account
        </Link>
      </p>
    </Card>
  )
}
