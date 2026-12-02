import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { CircleAlert } from 'lucide-react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import { getCategoriesForFounder, getServicesForFounder } from '../../config/serviceCatalog'
import { ENQUIRY_SOURCES, STATUSES, STATUS_ORDER } from '../../config/statusConfig'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { isValidPhone } from '../../utils/contact'
import { cn, inputClasses } from '../../utils/classes'

const optionalPhone = z.string().trim().refine((v) => !v || isValidPhone(v), 'Enter a valid phone number')

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the client’s full name').max(100, 'Name is too long'),
  whatsapp_number: z.string().trim().min(1, 'WhatsApp number is required').refine(isValidPhone, 'Enter a valid number with country code, e.g. +91 98765 43210'),
  phone: optionalPhone,
  email: z.union([z.literal(''), z.email('Enter a valid email address')]),
  location: z.string().trim().max(80, 'Keep the location short'),
  category: z.string().min(1, 'Choose a category'),
  service_id: z.string().min(1, 'Choose a service'),
  source: z.string().min(1, 'Choose where the enquiry came from'),
  message: z.string().max(1000, 'Keep the message under 1000 characters'),
  status: z.string().optional(),
})

const toFormValues = (enquiry) => ({
  name: enquiry?.name ?? '',
  whatsapp_number: enquiry?.whatsapp_number ?? '',
  phone: enquiry?.phone ?? '',
  email: enquiry?.email ?? '',
  location: enquiry?.location ?? '',
  category: enquiry?.category ?? '',
  service_id: enquiry?.service_id ?? '',
  source: enquiry?.source ?? '',
  message: enquiry?.message ?? '',
  status: 'new',
})

// Add (no `enquiry`) or edit. Mount only while open so the form starts fresh.
export default function EnquiryFormModal({ enquiry, onClose, onSaved }) {
  const { user } = useAuth()
  const isEdit = Boolean(enquiry)
  const categories = getCategoriesForFounder(user.id)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: toFormValues(enquiry) })

  const category = useWatch({ control, name: 'category' })
  const services = category ? getServicesForFounder(user.id, category) : []

  const submit = async (values) => {
    try {
      const saved = isEdit ? await enquiryService.update(enquiry.id, values) : await enquiryService.create(values)
      toast.success(savedMessage(isEdit ? 'Enquiry updated' : `Enquiry ${saved.enquiry_no} added`))
      onSaved?.(saved)
      onClose()
    } catch (error) {
      // Show Laravel validation errors next to the matching fields.
      const fieldErrors = error?.response?.data?.errors
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, messages]) => setError(field, { message: messages[0] }))
      }
      setError('root', { message: getErrorMessage(error, 'Could not save the enquiry.') })
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      size="lg"
      title={isEdit ? `Edit enquiry ${enquiry.enquiry_no}` : 'Add enquiry'}
      description={
        isEdit
          ? 'Update the client’s contact or service details.'
          : 'Record an enquiry received by phone, WhatsApp, social media or in person. It will be assigned to you.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="enquiry-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Add enquiry'}
          </Button>
        </>
      }
    >
      <form id="enquiry-form" onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
        {errors.root && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:col-span-2">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        )}

        <FormField id="enq-name" label="Full name" error={errors.name?.message} className="sm:col-span-2">
          {(props) => <input type="text" autoComplete="off" placeholder="Client’s full name" data-autofocus className={inputClasses(errors.name)} {...props} {...register('name')} />}
        </FormField>

        <FormField id="enq-whatsapp" label="WhatsApp number" error={errors.whatsapp_number?.message}>
          {(props) => <input type="tel" autoComplete="off" placeholder="+91 98765 43210" className={inputClasses(errors.whatsapp_number)} {...props} {...register('whatsapp_number')} />}
        </FormField>

        <FormField id="enq-phone" label="Phone number" optional hint="Only if different from WhatsApp" error={errors.phone?.message}>
          {(props) => <input type="tel" autoComplete="off" placeholder="+91 98765 43210" className={inputClasses(errors.phone)} {...props} {...register('phone')} />}
        </FormField>

        <FormField id="enq-email" label="Email address" optional error={errors.email?.message}>
          {(props) => <input type="email" autoComplete="off" placeholder="client@example.com" className={inputClasses(errors.email)} {...props} {...register('email')} />}
        </FormField>

        <FormField id="enq-location" label="Location" optional error={errors.location?.message}>
          {(props) => <input type="text" autoComplete="off" placeholder="City" className={inputClasses(errors.location)} {...props} {...register('location')} />}
        </FormField>

        <FormField id="enq-category" label="Service category" error={errors.category?.message}>
          {(props) => (
            <select
              className={inputClasses(errors.category)}
              {...props}
              {...register('category', { onChange: () => setValue('service_id', '') })}
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField
          id="enq-service"
          label="Interested service"
          hint={category ? undefined : 'Choose a category first'}
          error={errors.service_id?.message}
        >
          {(props) => (
            <select className={inputClasses(errors.service_id)} disabled={!category} {...props} {...register('service_id')}>
              <option value="" disabled>
                {category ? 'Select a service' : '—'}
              </option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id="enq-source" label="Enquiry source" error={errors.source?.message} className={isEdit ? 'sm:col-span-2' : undefined}>
          {(props) => (
            <select className={inputClasses(errors.source)} {...props} {...register('source')}>
              <option value="" disabled>
                Select a source
              </option>
              {Object.entries(ENQUIRY_SOURCES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        {!isEdit && (
          <FormField id="enq-status" label="Initial status" error={errors.status?.message}>
            {(props) => (
              <select className={inputClasses(errors.status)} {...props} {...register('status')}>
                {STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {STATUSES[s].label}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        )}

        <FormField
          id="enq-message"
          label="Message"
          optional
          hint="What the client asked about. Please don’t record medical or therapy details."
          error={errors.message?.message}
          className="sm:col-span-2"
        >
          {(props) => <textarea rows={3} placeholder="e.g. Asked about weekend batch timings" className={cn(inputClasses(errors.message), 'resize-y')} {...props} {...register('message')} />}
        </FormField>
      </form>
    </Modal>
  )
}
