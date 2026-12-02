import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { ArrowLeft, Check, CircleAlert, Eye, EyeOff, Info, X } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Card from '../../component/common/Card'
import Button from '../../component/common/Button'
import FormField from '../../component/common/FormField'
import { profileService } from '../../services/profile.service'
import { getErrorMessage, USE_MOCK_DATA } from '../../services/api'
import { cn, inputClasses } from '../../utils/classes'

const RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'An uppercase and a lowercase letter', test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: 'At least one number', test: (v) => /\d/.test(v) },
  { label: 'At least one symbol, e.g. ! @ # ?', test: (v) => /[^A-Za-z0-9]/.test(v) },
]

const schema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    password: z.string().refine((v) => RULES.every((r) => r.test(v)), 'Your new password doesn’t meet all the requirements'),
    password_confirmation: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.password === v.password_confirmation, { path: ['password_confirmation'], message: 'The passwords don’t match' })
  .refine((v) => !v.password || v.password !== v.current_password, { path: ['password'], message: 'Choose a password different from your current one' })

function PasswordInput({ field, register, error, autoComplete, props }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input type={visible ? 'text' : 'password'} autoComplete={autoComplete} className={cn(inputClasses(error), 'pr-10')} {...props} {...register(field)} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-body"
      >
        {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
      </button>
    </div>
  )
}

export default function ChangePassword() {
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { current_password: '', password: '', password_confirmation: '' } })

  const newPassword = useWatch({ control, name: 'password' })

  const submit = async (values) => {
    try {
      await profileService.changePassword(values)
      reset()
      toast.success('Password updated')
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors
      if (fieldErrors) Object.entries(fieldErrors).forEach(([field, messages]) => setError(field, { message: messages[0] }))
      setError('root', { message: getErrorMessage(error, 'Could not change your password.') })
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/profile" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to profile
      </Link>
      <PageHeader title="Change password" description="Choose a strong password to keep your enquiries safe." />

      <div className="max-w-xl">
        {USE_MOCK_DATA && (
          <div className="mb-5 flex gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-3 text-sm text-blue-900">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Demo mode: password changes need the live server, so nothing will be changed here.
          </div>
        )}

        <form onSubmit={handleSubmit(submit)} noValidate>
          <Card>
            {errors.root && (
              <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {errors.root.message}
              </div>
            )}
            <div className="space-y-4">
              <FormField id="current_password" label="Current password" error={errors.current_password?.message}>
                {(props) => <PasswordInput field="current_password" register={register} error={errors.current_password} autoComplete="current-password" props={props} />}
              </FormField>
              <FormField id="password" label="New password" error={errors.password?.message}>
                {(props) => <PasswordInput field="password" register={register} error={errors.password} autoComplete="new-password" props={{ ...props, 'aria-describedby': `${props['aria-describedby'] ?? ''} password-rules`.trim() }} />}
              </FormField>

              <ul id="password-rules" className="grid gap-1.5 rounded-lg bg-slate-50 px-3 py-3 sm:grid-cols-2" aria-label="Password requirements">
                {RULES.map((rule) => {
                  const ok = rule.test(newPassword)
                  return (
                    <li key={rule.label} className={cn('flex items-center gap-2 text-xs', ok ? 'text-success' : 'text-muted')}>
                      {ok ? <Check className="size-3.5 shrink-0" aria-hidden="true" /> : <X className="size-3.5 shrink-0" aria-hidden="true" />}
                      {rule.label}
                      <span className="sr-only">{ok ? '(met)' : '(not met yet)'}</span>
                    </li>
                  )
                })}
              </ul>

              <FormField id="password_confirmation" label="Confirm new password" error={errors.password_confirmation?.message}>
                {(props) => <PasswordInput field="password_confirmation" register={register} error={errors.password_confirmation} autoComplete="new-password" props={props} />}
              </FormField>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
              <Button as={Link} to="/profile" variant="secondary">
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Save password
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </div>
  )
}
