import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { useUiStore } from '../../stores/uiStore'
import { BadgeCheck, FileText, GraduationCap } from 'lucide-react'

export function DesignerVerifyPage() {
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const [school, setSchool] = useState('')
  const [years, setYears] = useState('')
  const [portfolio, setPortfolio] = useState('')

  function continueWithoutVerification() {
    pushToast('Continuing without verification (prototype). You are live for chats.', 'success')
    navigate('/designer', { replace: true })
  }

  function submitMock() {
    pushToast('Documents noted for later review. You can take chats now.', 'success')
    navigate('/designer', { replace: true })
  }

  return (
    <div>
      <PageHeader title="Designer verification" />
      <h2 className="mb-2 font-display text-[1.85rem] leading-tight">Show your credentials</h2>
      <p className="text-sm text-muted">
        Inspired by AstroTalk pundit onboarding — for this prototype you can skip uploads and still
        receive customer chats when online.
      </p>

      <div className="mt-5 grid gap-3">
        {[
          { icon: GraduationCap, title: 'Education / training', body: 'Fashion school, courses, certifications' },
          { icon: FileText, title: 'Portfolio proof', body: 'Lookbook link or Instagram / Behance' },
          { icon: BadgeCheck, title: 'Identity check', body: 'Mocked for now — real KYC later' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.title} className="flex items-start gap-3 p-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lavender-soft text-lavender">
                <Icon size={18} />
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-xs text-muted">{item.body}</p>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="mt-5 space-y-3 p-4">
        <Field label="School / institute (optional)">
          <TextInput value={school} onChange={(e) => setSchool(e.target.value)} placeholder="NIFT, FIDM, …" />
        </Field>
        <Field label="Years of experience (optional)">
          <TextInput value={years} onChange={(e) => setYears(e.target.value)} placeholder="3" />
        </Field>
        <Field label="Portfolio link (optional)">
          <TextInput value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="https://" />
        </Field>
        <Button fullWidth onClick={submitMock}>
          Save & continue
        </Button>
      </Card>

      <Button className="mt-3 w-full" variant="secondary" onClick={continueWithoutVerification}>
        Continue without verification
      </Button>
      <p className="mt-3 text-center text-xs text-muted">
        Customers can already find you in Explore when you are online.
      </p>
    </div>
  )
}
