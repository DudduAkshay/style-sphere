import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { AuthService } from '../../services/authService'
import { DesignerService } from '../../services/designerService'
import { WalletService } from '../../services/walletService'

export function RoleSignupPage({ role }: { role: 'CUSTOMER' | 'DESIGNER' }) {
  const navigate = useNavigate()
  const isDesigner = role === 'DESIGNER'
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
      const user = await AuthService.signup(name, email, password)
      WalletService.get(user.id)
      if (isDesigner) {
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
        await DesignerService.refreshFromSupabase()
        navigate('/designer/verify', { replace: true })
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
      <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">
        {isDesigner ? 'Designer application' : 'Customer signup'}
      </p>
      <h1 className="mt-2 font-display text-3xl">
        {isDesigner ? 'Join as a fashion designer' : 'Create your customer account'}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {isDesigner
          ? 'Next step is a quick credential checklist — you can continue without verification for this prototype.'
          : 'No email confirmation. Start booking designers right away.'}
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
          {isDesigner ? 'Create designer account' : 'Create customer account'}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        <Link to="/login" className="font-medium text-lavender">
          Portal choice
        </Link>
        {' · '}
        <Link
          to={isDesigner ? '/login/designer' : '/login/customer'}
          className="font-medium text-lavender"
        >
          Sign in
        </Link>
      </p>
    </Card>
  )
}
