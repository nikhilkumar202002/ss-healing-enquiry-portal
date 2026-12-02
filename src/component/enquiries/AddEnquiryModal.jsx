import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import { ENQUIRY_SOURCES, ROLE_LABELS, SERVICE_OPTIONS } from '../../config/constants'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { cn, inputClasses } from '../../utils/classes'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the client’s full name').max(100, 'Name is too long'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .refine((value) => /^\+?[\d\s-]{10,16}$/.test(value) && value.replace(/\D/g, '').length >= 10, 'Enter a valid phone number'),
  email: z.union([z.literal(''), z.email('Enter a valid email address')]),
  service: z.string().min(1, 'Choose a service'),
  source: z.string().min(1, 'Choose where the enquiry came from'),
  notes: z.string().max(1000, 'Keep notes under 1000 characters'),
})

const emptyValues = { name: '', phone: '', email: '', service: '', source: '', notes: '' }

// Mount only while open, so every opening starts with an empty form.
export default function AddEnquiryModal({ onClose, onCreated }) {
  const { user } = useAuth()
  const services = SERVICE_OPTIONS[user.role] ?? []

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: emptyValues })

  const submit = async (values) => {
    try {
      // The enquiry always belongs to the signed-in account; no category is sent.
      const enquiry = await enquiryService.create(values, user.role)
      toast.success(savedMessage(`Enquiry ${enquiry.id} added`))
      onCreated?.(enquiry)
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not add the enquiry.'))
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      size="lg"
      title="Add enquiry"
      description={`Record an enquiry received by phone, WhatsApp, Instagram or in person. It will be added to your ${ROLE_LABELS[user.role]} enquiries.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="add-enquiry-form" loading={isSubmitting}>
            {isSubmitting ? 'Adding…' : 'Add enquiry'}
          </Button>
        </>
      }
    >
      <form id="add-enquiry-form" onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField id="enquiry-name" label="Full name" error={errors.name?.message}>
          {(props) => (
            <input type="text" autoComplete="off" placeholder="e.g. Priya Nair" data-autofocus className={inputClasses(errors.name)} {...props} {...register('name')} />
          )}
        </FormField>

        <FormField id="enquiry-phone" label="Phone number" error={errors.phone?.message}>
          {(props) => <input type="tel" autoComplete="off" placeholder="+91 98765 43210" className={inputClasses(errors.phone)} {...props} {...register('phone')} />}
        </FormField>

        <FormField id="enquiry-email" label="Email address" optional error={errors.email?.message} className="sm:col-span-2">
          {(props) => <input type="email" autoComplete="off" placeholder="client@example.com" className={inputClasses(errors.email)} {...props} {...register('email')} />}
        </FormField>

        <FormField id="enquiry-service" label="Interested service" error={errors.service?.message}>
          {(props) => (
            <select className={inputClasses(errors.service)} {...props} {...register('service')}>
              <option value="" disabled>
                Select a service
              </option>
              {services.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id="enquiry-source" label="Enquiry source" error={errors.source?.message}>
          {(props) => (
            <select className={inputClasses(errors.source)} {...props} {...register('source')}>
              <option value="" disabled>
                Select a source
              </option>
              {ENQUIRY_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id="enquiry-notes" label="Message or notes" optional error={errors.notes?.message} className="sm:col-span-2">
          {(props) => (
            <textarea
              rows={4}
              placeholder="What did the client ask about?"
              className={cn(inputClasses(errors.notes), 'resize-y')}
              {...props}
              {...register('notes')}
            />
          )}
        </FormField>
      </form>
    </Modal>
  )
}
