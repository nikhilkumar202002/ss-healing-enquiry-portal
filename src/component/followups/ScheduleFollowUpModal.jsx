import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { CircleAlert, Info } from 'lucide-react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import { FOLLOW_UP_METHODS, REMINDER_OPTIONS } from '../../config/statusConfig'
import { followUpService } from '../../services/followup.service'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { combineDateTime, formatDateTime, toDateInput, toTimeInput, DAY_MS } from '../../utils/format'
import { cn, inputClasses } from '../../utils/classes'

const schema = z
  .object({
    enquiry_id: z.string().min(1, 'Choose the related enquiry'),
    date: z.string().min(1, 'Choose a date'),
    time: z.string().min(1, 'Choose a time'),
    method: z.string().min(1, 'Choose how you will follow up'),
    reminder: z.string(),
    notes: z.string().max(500, 'Keep notes under 500 characters'),
  })
  .refine((v) => !v.date || !v.time || combineDateTime(v.date, v.time).getTime() > Date.now(), {
    path: ['time'],
    message: 'Choose a time in the future',
  })
  .refine((v) => !v.date || combineDateTime(v.date, '00:00').getTime() < Date.now() + 366 * DAY_MS, {
    path: ['date'],
    message: 'Choose a date within the next year',
  })

function defaults(followUp, enquiry) {
  const existing = followUp && new Date(followUp.scheduled_at) > new Date() ? new Date(followUp.scheduled_at) : null
  const tomorrow = new Date(Date.now() + DAY_MS)
  return {
    enquiry_id: String(followUp?.enquiry_id ?? enquiry?.id ?? ''),
    date: toDateInput(existing ?? tomorrow),
    time: existing ? toTimeInput(existing) : '10:00',
    method: followUp?.method ?? 'whatsapp',
    reminder: followUp?.reminder ?? '1h',
    notes: followUp?.notes ?? '',
  }
}

/*
 * Schedule a follow-up (optionally for a given `enquiry`), or reschedule an
 * existing pending `followUp`.
 */
export default function ScheduleFollowUpModal({ enquiry, followUp, onClose }) {
  const isReschedule = Boolean(followUp)
  const pickEnquiry = !enquiry && !followUp
  const blocked = !isReschedule && enquiry?.next_follow_up

  const { data: options } = useAsyncData(() => (pickEnquiry ? enquiryService.options() : Promise.resolve(null)), 'options')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: defaults(followUp, enquiry) })

  const submit = async (values) => {
    const payload = {
      scheduled_at: combineDateTime(values.date, values.time).toISOString(),
      method: values.method,
      reminder: values.reminder,
      notes: values.notes.trim(),
    }
    try {
      if (isReschedule) await followUpService.reschedule(followUp.id, payload)
      else await followUpService.schedule({ enquiry_id: Number(values.enquiry_id), ...payload })
      toast.success(savedMessage(isReschedule ? 'Follow-up rescheduled' : 'Follow-up scheduled'))
      onClose()
    } catch (error) {
      setError('root', { message: getErrorMessage(error, 'Could not save the follow-up.') })
    }
  }

  const name = followUp?.enquiry?.name ?? enquiry?.name

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      size="md"
      title={isReschedule ? 'Reschedule follow-up' : 'Schedule follow-up'}
      description={name ? `${name} · ${followUp?.enquiry?.service_name ?? enquiry?.service_name}` : 'Plan your next conversation with a client.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="follow-up-form" loading={isSubmitting} disabled={Boolean(blocked)}>
            {isReschedule ? 'Reschedule' : 'Schedule'}
          </Button>
        </>
      }
    >
      {blocked ? (
        <div className="flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          This enquiry already has a follow-up on {formatDateTime(enquiry.next_follow_up)}. Reschedule or complete that one instead.
        </div>
      ) : (
        <form id="follow-up-form" onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
          {errors.root && (
            <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:col-span-2">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {errors.root.message}
            </div>
          )}

          {pickEnquiry && (
            <FormField id="fu-enquiry" label="Related enquiry" error={errors.enquiry_id?.message} className="sm:col-span-2">
              {(props) => (
                <select className={inputClasses(errors.enquiry_id)} disabled={!options} data-autofocus {...props} {...register('enquiry_id')}>
                  <option value="" disabled>
                    {options ? 'Select an enquiry' : 'Loading enquiries…'}
                  </option>
                  {options?.map((o) => (
                    <option key={o.id} value={o.id} disabled={o.has_pending_follow_up}>
                      {o.name} · {o.service_name} ({o.enquiry_no}){o.has_pending_follow_up ? ' · already scheduled' : ''}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          )}

          <FormField id="fu-date" label="Date" error={errors.date?.message}>
            {(props) => (
              <input type="date" min={toDateInput()} className={inputClasses(errors.date)} data-autofocus={pickEnquiry ? undefined : true} {...props} {...register('date')} />
            )}
          </FormField>
          <FormField id="fu-time" label="Time" error={errors.time?.message}>
            {(props) => <input type="time" step={900} className={inputClasses(errors.time)} {...props} {...register('time')} />}
          </FormField>

          <FormField id="fu-method" label="Follow-up method" error={errors.method?.message}>
            {(props) => (
              <select className={inputClasses(errors.method)} {...props} {...register('method')}>
                {Object.entries(FOLLOW_UP_METHODS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="fu-reminder" label="Reminder" optional hint="Saved now; reminders are sent once the server is connected.">
            {(props) => (
              <select className={inputClasses(false)} {...props} {...register('reminder')}>
                {Object.entries(REMINDER_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <FormField id="fu-notes" label="Notes" optional error={errors.notes?.message} className="sm:col-span-2">
            {(props) => <textarea rows={3} placeholder="What do you want to discuss?" className={cn(inputClasses(errors.notes), 'resize-y')} {...props} {...register('notes')} />}
          </FormField>
        </form>
      )}
    </Modal>
  )
}
