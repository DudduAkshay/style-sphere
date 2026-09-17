import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { AuthService } from '../../services/authService'
import { DesignerService } from '../../services/designerService'

export function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [asDesigner, setAsDesigner] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const user = await AuthService.signup(name, email, password)
      if (asDesigner) {
        await DesignerService.registerAsDesigner({
          fullName: user.name,
          avatarUrl: user.avatarUrl,
          professionalTitle: 'Fashion Designer',
          bio: `${user.name} is available for styling consultations on StyleSphere.`,
          specialties: ['Personal Styling', 'Occasion Wear'],
          experienceYears: 1,
          languages: ['English'],
          location: 'India',
          pricing: { CHAT: 200, VOICE: 350, VIDEO: 550 },
          online: true,
        })
        // Ensure every customer session sees the new designer in Explore/Home.
        await DesignerService.refreshFromSupabase()
        navigate('/designer/profile', { replace: true })
      } else {
        navigate('/home', { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <h1 className="font-display text-3xl">Join StyleSphere</h1>
      <p className="mt-1 text-sm text-muted">
        {asDesigner
          ? 'Create an account and go straight to your designer profile. No email confirmation.'
          : 'Create a customer account and start immediately. No email confirmation.'}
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
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={asDesigner}
            onChange={(event) => setAsDesigner(event.target.checked)}
          />
          I am a fashion designer
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" fullWidth loading={loading}>
          Create account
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
