// Tiny shared "data changed" signal. Services call notifyDataChanged() after
// every successful write, and screens that read data re-fetch, so the
// dashboard, lists, details and notifications always agree.

let version = 0
const listeners = new Set()

export function notifyDataChanged() {
  version += 1
  listeners.forEach((listener) => listener())
}

export const subscribeToData = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getDataVersion = () => version
