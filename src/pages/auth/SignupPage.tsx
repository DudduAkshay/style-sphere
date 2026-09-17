import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthBack } from '../../components/auth/AuthBack'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { AuthService } from '../../services/authService'

export function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await AuthService.signup(name, email, password)
      navigate('/onboarding', { replace: true, state: { fromSignup: true } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <AuthBack to="/" label="Back to welcome" />
      <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Step 1 of 2</p>
      <h1 className="mt-2 font-display text-3xl">Create your account</h1>
      <p className="mt-1 text-sm text-muted">
        After this, you’ll add your photo, age, complexion, and style preferences.
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field label="Full name">
          <TextInput required value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Email">
          <TextInput
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label="Password">
          <TextInput
            type="password"
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" fullWidth loading={loading}>
          Continue to your details
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-lavender">
          Sign in
        </Link>
      </p>
    </Card>
  )
}
