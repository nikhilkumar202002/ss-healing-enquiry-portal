import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../common/Modal'
import Button from '../common/Button'
import StatusBadge from '../common/StatusBadge'
import { STATUS_ORDER } from '../../config/constants'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/classes'

// Mount with a `key` per enquiry so the selection resets.
export default function UpdateStatusModal({ enquiry, onClose, onUpdated }) {
  const { user } = useAuth()
  const [status, setStatus] = useState(enquiry.status)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const updated = await enquiryService.updateStatus(enquiry.id, status, user.role)
      toast.success(savedMessage('Status updated'))
      onUpdated?.(updated)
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
      description={`${enquiry.name} · ${enquiry.id}`}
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
              />
              <StatusBadge status={value} />
              {value === enquiry.status && <span className="ml-auto text-xs text-muted">Current</span>}
            </label>
          ))}
        </div>
      </fieldset>
      {status === 'follow_up' && enquiry.status !== 'follow_up' && (
        <p className="mt-3 text-xs text-muted">Tip: use "Schedule follow-up" to set a date and time as well.</p>
      )}
    </Modal>
  )
}
