import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../common/Modal'
import Button from '../common/Button'
import StatusBadge from '../common/StatusBadge'
import { STATUS_ORDER } from '../../config/statusConfig'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { toDateInput } from '../../utils/format'
import { cn, inputClasses } from '../../utils/classes'

export default function UpdateStatusModal({ enquiry, onClose }) {
  const [status, setStatus] = useState(enquiry.status)
  const [convertedOn, setConvertedOn] = useState(toDateInput())
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await enquiryService.updateStatus(enquiry.id, {
        status,
        // Noon local time, so the date doesn't shift across time zones.
        converted_at: status === 'converted' && convertedOn ? new Date(`${convertedOn}T12:00`).toISOString() : undefined,
      })
      toast.success(savedMessage('Status updated'))
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update the status.'))
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!saving}
      size="sm"
      title="Update status"
      description={`${enquiry.name} · ${enquiry.enquiry_no}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={saving} disabled={status === enquiry.status}>
            Save status
          </Button>
        </>
      }
    >
      <fieldset>
        <legend className="sr-only">Enquiry status</legend>
        <div className="space-y-2">
          {STATUS_ORDER.map((value) => (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors',
                status === value ? 'border-primary bg-lavender/50' : 'border-line hover:bg-slate-50',
              )}
            >
              <input
                type="radio"
                name="status"
                value={value}
                checked={status === value}
                onChange={() => setStatus(value)}
                className="size-4 accent-primary"
                data-autofocus={value === enquiry.status ? true : undefined}
              />
              <StatusBadge status={value} />
              {value === enquiry.status && <span className="ml-auto text-xs text-muted">Current</span>}
            </label>
          ))}
        </div>
      </fieldset>

      {status === 'converted' && status !== enquiry.status && (
        <label className="mt-4 block text-sm font-medium text-heading">
          Conversion date <span className="font-normal text-muted">(optional)</span>
          <input
            type="date"
            value={convertedOn}
            max={toDateInput()}
            onChange={(e) => setConvertedOn(e.target.value)}
            className={cn(inputClasses(false), 'mt-1.5')}
          />
        </label>
      )}
      {status === 'follow_up' && enquiry.status !== 'follow_up' && !enquiry.next_follow_up && (
        <p className="mt-3 text-xs text-muted">Tip: “Schedule follow-up” sets a date and time and updates the status for you.</p>
      )}
    </Modal>
  )
}
