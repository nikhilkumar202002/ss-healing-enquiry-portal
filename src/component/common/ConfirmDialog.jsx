import { useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'

// For destructive actions. `onConfirm` may return a promise.
export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Keep it', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  const handleConfirm = async () => {
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } catch {
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      size="sm"
      onClose={onClose}
      dismissible={!busy}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy} data-autofocus>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-error">
          <TriangleAlert className="size-5" aria-hidden="true" />
        </span>
        <p className="pt-2 text-sm text-body">{message}</p>
      </div>
    </Modal>
  )
}
