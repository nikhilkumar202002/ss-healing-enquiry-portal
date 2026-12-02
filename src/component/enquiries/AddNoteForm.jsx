import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '../common/Button'
import { enquiryService } from '../../services/enquiry.service'
import { getErrorMessage, savedMessage } from '../../services/api'
import { cn, inputClasses } from '../../utils/classes'

const MAX = 1000

export default function AddNoteForm({ enquiryId }) {
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!body.trim()) return setError('Write a note first.')
    if (body.length > MAX) return setError(`Keep notes under ${MAX} characters.`)
    setSaving(true)
    setError('')
    try {
      await enquiryService.addNote(enquiryId, body)
      setBody('')
      toast.success(savedMessage('Note added'))
    } catch (e) {
      setError(getErrorMessage(e, 'Could not add the note.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="new-note" className="sr-only">
        Add a note
      </label>
      <textarea
        id="new-note"
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add an operational note, e.g. ‘Prefers calls after 6 pm’"
        aria-invalid={Boolean(error)}
        aria-describedby="new-note-help"
        className={cn(inputClasses(Boolean(error)), 'resize-y')}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p id="new-note-help" className={cn('text-xs', error ? 'text-error' : 'text-muted')}>
          {error || 'Keep notes practical. Please don’t record medical or therapy details.'}
        </p>
        <Button type="submit" size="sm" loading={saving} disabled={!body.trim()}>
          Add note
        </Button>
      </div>
    </form>
  )
}
