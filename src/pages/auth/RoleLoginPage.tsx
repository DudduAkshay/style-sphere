import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { CUSTOMER_DEMO_EMAIL, DEMO_PASSWORD, DESIGNER_DEMO_EMAIL } from '../../constants'
import { AuthService } from '../../services/authService'
import { WalletService } from '../../services/walletService'
import { useUiStore } from '../../stores/uiStore'

export function RoleLoginPage({ role }: { role: 'CUSTOMER' | 'DESIGNER' }) {
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const isDesigner = role === 'DESIGNER'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function finish(user: Awaited<ReturnType<typeof AuthService.login>>) {
    WalletService.get(user.id)
    if (isDesigner) {
      if (user.role !== 'DESIGNER') {
        throw new Error('This account is not a fashion designer. Use Customer login or apply as designer.')
      }
      pushToast(`Welcome, ${user.name.split(' ')[0]}`, 'success')
      navigate('/designer', { replace: true })
      return
    }
    if (user.role === 'DESIGNER') {
      throw new Error('Designer accounts use Designer login.')
    }
    pushToast(`Welcome back, ${user.name.split(' ')[0]}`, 'success')
    navigate('/home', { replace: true })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const user = await AuthService.login(email, password)
      await finish(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  async function demo() {
    setLoading(true)
    setError(null)
    const demoEmail = isDesigner ? DESIGNER_DEMO_EMAIL : CUSTOMER_DEMO_EMAIL
    setEmail(demoEmail)
    setPassword(DEMO_PASSWORD)
    try {
      const user = await AuthService.login(demoEmail, DEMO_PASSWORD)
      await finish(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">
        {isDesigner ? 'Designer portal' : 'Customer portal'}
      </p>
      <h1 className="mt-2 font-display text-3xl">
        {isDesigner ? 'Fashion designer login' : 'Customer login'}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {isDesigner
          ? 'Sign in to go online, accept chats, and manage weekly payouts.'
          : 'Sign in to book stylists and pay from your wallet.'}
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field label="Email">
          <TextInput
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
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
      <Button className="mt-3 w-full" variant="soft" disabled={loading} onClick={() => void demo()}>
        {isDesigner ? 'Demo designer' : 'Demo customer'}
      </Button>
      <p className="mt-5 text-center text-sm text-muted">
        <Link to="/login" className="font-medium text-lavender">
          Back to portal choice
        </Link>
        {' · '}
        <Link
          to={isDesigner ? '/signup/designer' : '/signup/customer'}
          className="font-medium text-lavender"
        >
          Create account
        </Link>
      </p>
    </Card>
  )
}
