import toast from 'react-hot-toast'
import EnquiryFormModal from './EnquiryFormModal'
import UpdateStatusModal from './UpdateStatusModal'
import ScheduleFollowUpModal from '../followups/ScheduleFollowUpModal'
import CompleteFollowUpModal from '../followups/CompleteFollowUpModal'
import ConfirmDialog from '../common/ConfirmDialog'
import { followUpService } from '../../services/followup.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { formatDateTime } from '../../utils/format'

// Renders whichever dialog useActionDialogs() opened.
export default function ActionDialogs({ dialog, onClose, onEnquiryCreated }) {
  if (!dialog) return null
  const { type, enquiry, followUp } = dialog

  switch (type) {
    case 'add':
      return <EnquiryFormModal onClose={onClose} onSaved={onEnquiryCreated} />
    case 'edit':
      return <EnquiryFormModal enquiry={enquiry} onClose={onClose} />
    case 'status':
      return <UpdateStatusModal enquiry={enquiry} onClose={onClose} />
    case 'schedule':
      return <ScheduleFollowUpModal enquiry={enquiry} onClose={onClose} />
    case 'reschedule':
      return <ScheduleFollowUpModal followUp={followUp} onClose={onClose} />
    case 'complete':
      return <CompleteFollowUpModal followUp={followUp} onClose={onClose} />
    case 'cancel':
      return (
        <ConfirmDialog
          title="Cancel this follow-up?"
          message={`The follow-up with ${followUp.enquiry.name} on ${formatDateTime(followUp.scheduled_at)} will be cancelled. It stays in the history.`}
          confirmLabel="Cancel follow-up"
          cancelLabel="Keep it"
          onClose={onClose}
          onConfirm={async () => {
            try {
              await followUpService.cancel(followUp.id)
              toast.success(savedMessage('Follow-up cancelled'))
            } catch (error) {
              toast.error(getErrorMessage(error, 'Could not cancel the follow-up.'))
              throw error
            }
          }}
        />
      )
    default:
      return null
  }
}
