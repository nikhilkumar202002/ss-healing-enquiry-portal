import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Camera, CircleAlert, ExternalLink, KeyRound, Lock } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Card from '../../component/common/Card'
import Avatar from '../../component/common/Avatar'
import Button from '../../component/common/Button'
import FormField from '../../component/common/FormField'
import ErrorState from '../../component/common/ErrorState'
import { CardSkeleton } from '../../component/common/LoadingSkeleton'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { profileService } from '../../services/profile.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { ROLE_LABELS } from '../../config/founders'
import { isValidPhone } from '../../utils/contact'
import { cn, inputClasses } from '../../utils/classes'

const MAX_PHOTO_BYTES = 2 * 1024 * 1024

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(100, 'Name is too long'),
  designation: z.string().trim().min(2, 'Enter your professional designation').max(160, 'Keep the designation under 160 characters'),
  phone: z.string().trim().refine((v) => !v || isValidPhone(v), 'Enter a valid phone number'),
})

function ProfileForm({ profile }) {
  const { updateUser } = useAuth()
  const fileRef = useRef(null)
  const [photo, setPhoto] = useState(null) // { file, preview }
  const [photoError, setPhotoError] = useState('')

  const defaults = { name: profile.name, designation: profile.designation ?? '', phone: profile.phone ?? '' }
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(schema), defaultValues: defaults })

  const choosePhoto = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setPhotoError('Use a JPG, PNG or WebP image.')
    if (file.size > MAX_PHOTO_BYTES) return setPhotoError('Choose an image smaller than 2 MB.')
    setPhotoError('')
    const reader = new FileReader()
    reader.onload = () => setPhoto({ file, preview: reader.result })
    reader.readAsDataURL(file)
  }

  const cancel = () => {
    reset(defaults)
    setPhoto(null)
    setPhotoError('')
  }

  const submit = async (values) => {
    try {
      const updated = await profileService.update({ ...values, photo: photo?.file, photoPreview: photo?.preview })
      updateUser(updated)
      reset({ name: updated.name, designation: updated.designation ?? '', phone: updated.phone ?? '' })
      setPhoto(null)
      toast.success(savedMessage('Profile updated'))
    } catch (error) {
      setError('root', { message: getErrorMessage(error, 'Could not save your profile.') })
    }
  }

  const changed = isDirty || Boolean(photo)

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <Card title="Personal information" titleId="personal-title" description="How you appear in the portal.">
        {errors.root && (
          <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={profile.name} src={photo?.preview ?? profile.profile_image} size="lg" className="size-20 text-2xl" />
          <div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="profile-photo" onChange={choosePhoto} />
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} aria-describedby="photo-help">
              <Camera className="size-4" aria-hidden="true" />
              {photo || profile.profile_image ? 'Change photo' : 'Upload photo'}
            </Button>
            <p id="photo-help" className={cn('mt-1.5 text-xs', photoError ? 'text-error' : 'text-muted')}>
              {photoError || (photo ? 'Preview. Save changes to keep this photo.' : 'JPG, PNG or WebP, up to 2 MB.')}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <FormField id="profile-name" label="Full name" error={errors.name?.message}>
            {(props) => <input type="text" autoComplete="name" className={inputClasses(errors.name)} {...props} {...register('name')} />}
          </FormField>
          <FormField id="profile-phone" label="Contact number" optional error={errors.phone?.message}>
            {(props) => <input type="tel" autoComplete="tel" className={inputClasses(errors.phone)} {...props} {...register('phone')} />}
          </FormField>
          <FormField id="profile-designation" label="Professional designation" error={errors.designation?.message} className="sm:col-span-2">
            {(props) => <textarea rows={2} className={cn(inputClasses(errors.designation), 'resize-y')} {...props} {...register('designation')} />}
          </FormField>
          <FormField id="profile-email" label="Email" hint="Your sign-in email. Contact the developer to change it.">
            {(props) => <input type="email" value={profile.email} readOnly className={cn(inputClasses(false), 'bg-slate-50 text-muted')} {...props} />}
          </FormField>
          <FormField id="profile-role" label="Account role" hint="Set for your account and can’t be changed here.">
            {(props) => (
              <div className="relative">
                <input type="text" value={ROLE_LABELS[profile.role] ?? profile.role} readOnly className={cn(inputClasses(false), 'bg-slate-50 pr-9 text-muted')} {...props} />
                <Lock className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              </div>
            )}
          </FormField>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={cancel} disabled={!changed || isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!changed}>
            Save changes
          </Button>
        </div>
      </Card>
    </form>
  )
}

export default function Profile() {
  const { user } = useAuth()
  const [retry, setRetry] = useState(0)
  const { data: profile, error } = useAsyncData(() => profileService.get(), `${user.id}:${retry}`)

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Your personal details and account settings." />

      {!profile && error ? (
        <div className="rounded-xl border border-line bg-white">
          <ErrorState title="We couldn't load your profile" error={error} onRetry={() => setRetry((r) => r + 1)} />
        </div>
      ) : !profile ? (
        <CardSkeleton lines={6} />
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <ProfileForm key={profile.id} profile={profile} />

          <div className="space-y-5">
            <Card title="Security" titleId="security-title">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-lavender text-primary">
                  <KeyRound className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-heading">Password</p>
                  <p className="text-[13px] text-muted">Use a strong password you don’t use anywhere else.</p>
                  <Button as={Link} to="/profile/change-password" variant="secondary" size="sm" className="mt-3">
                    Change password
                  </Button>
                </div>
              </div>
            </Card>

            <Card title="Professional areas" titleId="areas-title">
              <ul className="flex flex-wrap gap-2">
                {(profile.areas ?? user.areas ?? []).map((area) => (
                  <li key={area} className="rounded-full bg-lavender px-2.5 py-1 text-xs font-medium text-primary">
                    {area}
                  </li>
                ))}
              </ul>
              {(profile.profile_url ?? user.profile_url) && (
                <a
                  href={profile.profile_url ?? user.profile_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline"
                >
                  View public profile on sshealingrays.com
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
