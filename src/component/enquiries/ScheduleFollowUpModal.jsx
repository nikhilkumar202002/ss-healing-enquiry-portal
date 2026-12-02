import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import { PRIORITIES } from '../../config/constants'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { inputClasses } from '../../utils/classes'

const schema = z.object({
  follow_up_at: z
    .string()
    .min(1, 'Choose a date and time')
    .refine((value) => new Date(value).getTime() > Date.now(), 'Choose a time in the future'),
  priority: z.enum(['high', 'medium', 'low']),
})

// Value for <input type="datetime-local">: tomorrow at 10:00, local time.
function defaultFollowUpTime() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(10, 0, 0, 0)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T10:00`
}

export default function ScheduleFollowUpModal({ enquiry, onClose, onUpdated }) {
  const { user } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { follow_up_at: defaultFollowUpTime(), priority: enquiry.priority ?? 'medium' },
  })

  const submit = async (values) => {
    try {
      const updated = await enquiryService.scheduleFollowUp(
        enquiry.id,
        { follow_up_at: new Date(values.follow_up_at).toISOString(), priority: values.priority },
        user.role,
      )
      toast.success(savedMessage('Follow-up scheduled'))
      onUpdated?.(updated)
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not schedule the follow-up.'))
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      size="sm"
      title="Schedule follow-up"
      description={`${enquiry.name} · ${enquiry.service}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="follow-up-form" loading={isSubmitting}>
            Schedule
          </Button>
        </>
      }
    >
      <form id="follow-up-form" onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
        <FormField id="follow_up_at" label="Date and time" error={errors.follow_up_at?.message}>
          {(props) => <input type="datetime-local" data-autofocus className={inputClasses(errors.follow_up_at)} {...props} {...register('follow_up_at')} />}
        </FormField>
        <FormField id="priority" label="Priority" error={errors.priority?.message}>
          {(props) => (
            <select className={inputClasses(errors.priority)} {...props} {...register('priority')}>
              {Object.entries(PRIORITIES).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </form>
    </Modal>
  )
}
