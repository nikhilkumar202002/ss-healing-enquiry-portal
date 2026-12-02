import { useCallback, useState } from 'react'

/*
 * One place to open the enquiry and follow-up dialogs from any page.
 * open('status' | 'schedule' | 'reschedule' | 'complete' | 'cancel' | 'edit' | 'add', payload)
 * Render <ActionDialogs dialog={dialog} onClose={close} /> once on the page.
 */
export function useActionDialogs() {
  const [dialog, setDialog] = useState(null)
  const open = useCallback((type, payload = {}) => setDialog({ type, ...payload }), [])
  const close = useCallback(() => setDialog(null), [])
  return { dialog, open, close }
}
