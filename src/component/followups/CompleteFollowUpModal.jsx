import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { CircleAlert } from 'lucide-react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import { FOLLOW_UP_METHODS, FOLLOW_UP_OUTCOMES, STATUSES, STATUS_ORDER } from '../../config/statusConfig'
import { followUpService } from '../../services/followup.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { combineDateTime, daysAgoInput, formatDateTime, toDateInput } from '../../utils/format'
import { cn, inputClasses } from '../../utils/classes'

const schema = z
  .object({
    outcome: z.string().min(1, 'Choose the outcome'),
    outcome_note: z.string().max(500, 'Keep the note under 500 characters'),
    enquiry_status: z.string(),
    schedule_next: z.boolean(),
    next_date: z.string(),
    next_time: z.string(),
    next_method: z.string(),
  })
  .superRefine((v, ctx) => {
    if (!v.schedule_next) return
    if (!v.next_date) ctx.addIssue({ code: 'custom', path: ['next_date'], message: 'Choose a date' })
    if (!v.next_time) ctx.addIssue({ code: 'custom', path: ['next_time'], message: 'Choose a time' })
    if (v.next_date && v.next_time && combineDateTime(v.next_date, v.next_time).getTime() <= Date.now()) {
      ctx.addIssue({ code: 'custom', path: ['next_time'], message: 'Choose a time in the future' })
    }
    if (['converted', 'not_interested', 'closed'].includes(v.enquiry_status)) {
      ctx.addIssue({ code: 'custom', path: ['schedule_next'], message: `A ${STATUSES[v.enquiry_status].label.toLowerCase()} enquiry doesn’t need another follow-up` })
    }
  })

export default function CompleteFollowUpModal({ followUp, onClose }) {
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      outcome: '',
      outcome_note: '',
      enquiry_status: followUp.enquiry.status,
      schedule_next: false,
      next_date: daysAgoInput(-2),
      next_time: '10:00',
      next_method: followUp.method,
    },
  })
  const scheduleNext = useWatch({ control, name: 'schedule_next' })

  const submit = async (v) => {
    try {
      await followUpService.complete(followUp, {
        outcome: v.outcome,
        outcome_note: v.outcome_note.trim(),
        enquiry_status: v.enquiry_status,
        next: v.schedule_next
          ? { scheduled_at: combineDateTime(v.next_date, v.next_time).toISOString(), method: v.next_method, reminder: '1h', notes: null }
          : null,
      })
      toast.success(savedMessage(v.schedule_next ? 'Follow-up completed and next one scheduled' : 'Follow-up completed'))
      onClose()
    } catch (error) {
      setError('root', { message: getErrorMessage(error, 'Could not complete the follow-up.') })
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      size="md"
      title="Complete follow-up"
      description={`${followUp.enquiry.name} · planned for ${formatDateTime(followUp.scheduled_at)}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="complete-form" loading={isSubmitting}>
            Mark as completed
          </Button>
        </>
      }
    >
      <form id="complete-form" onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
        {errors.root && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:col-span-2">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        )}

        <FormField id="fc-outcome" label="Outcome" error={errors.outcome?.message}>
          {(props) => (
            <select className={inputClasses(errors.outcome)} data-autofocus {...props} {...register('outcome')}>
              <option value="" disabled>
                Select the outcome
              </option>
              {Object.entries(FOLLOW_UP_OUTCOMES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id="fc-status" label="Enquiry status">
          {(props) => (
            <select className={inputClasses(false)} {...props} {...register('enquiry_status')}>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUSES[s].label}
                  {s === followUp.enquiry.status ? ' (current)' : ''}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id="fc-note" label="Follow-up note" optional error={errors.outcome_note?.message} className="sm:col-span-2">
          {(props) => <textarea rows={3} placeholder="What was discussed?" className={cn(inputClasses(errors.outcome_note), 'resize-y')} {...props} {...register('outcome_note')} />}
        </FormField>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5">
            <span>
              <span className="block text-sm font-medium text-heading">Schedule the next follow-up</span>
              <span className="block text-xs text-muted">Keeps this one in the history and adds a new one.</span>
            </span>
            <input type="checkbox" role="switch" className="peer sr-only" {...register('schedule_next')} />
            <span
              aria-hidden="true"
              className="relative h-6 w-10 shrink-0 rounded-full bg-slate-200 transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
            />
          </label>
          {errors.schedule_next && <p className="mt-1.5 text-xs text-error">{errors.schedule_next.message}</p>}
        </div>

        {scheduleNext && (
          <>
            <FormField id="fc-next-date" label="Next date" error={errors.next_date?.message}>
              {(props) => <input type="date" min={toDateInput()} className={inputClasses(errors.next_date)} {...props} {...register('next_date')} />}
            </FormField>
            <FormField id="fc-next-time" label="Next time" error={errors.next_time?.message}>
              {(props) => <input type="time" step={900} className={inputClasses(errors.next_time)} {...props} {...register('next_time')} />}
            </FormField>
            <FormField id="fc-next-method" label="Method" className="sm:col-span-2">
              {(props) => (
                <select className={inputClasses(false)} {...props} {...register('next_method')}>
                  {Object.entries(FOLLOW_UP_METHODS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          </>
        )}
      </form>
    </Modal>
  )
}
