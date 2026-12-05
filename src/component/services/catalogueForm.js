import { z } from 'zod'
import { getFieldErrors, getErrorMessage } from '../../services/api'

// Same rule as the API: lowercase words separated by single hyphens. Blank lets the API generate one.
export const slugField = z
  .string()
  .trim()
  .max(100, 'Keep the slug under 100 characters')
  .refine((v) => !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), 'Use lowercase letters, numbers and single hyphens only')

/*
 * Puts the API's 422 field errors on the matching form inputs. `fieldMap`
 * maps API field names (array fields like founder_ids.0 use their base name)
 * to form field names. Anything that can't be placed goes in the form banner.
 */
export function applyServerErrors(error, setError, fieldMap, fallback) {
  let placed = false
  for (const [key, message] of Object.entries(getFieldErrors(error))) {
    const field = fieldMap[key.split('.')[0]]
    if (!field) continue
    setError(field, { message })
    placed = true
  }
  if (!placed) setError('root', { message: getErrorMessage(error, fallback) })
}
