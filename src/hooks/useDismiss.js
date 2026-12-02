import { useEffect, useRef } from 'react'

// Calls onDismiss when the user clicks outside every given ref or presses Escape.
export function useDismiss(refs, onDismiss, enabled = true) {
  const callback = useRef(onDismiss)
  const refList = useRef(refs)

  useEffect(() => {
    callback.current = onDismiss
    refList.current = refs
  })

  useEffect(() => {
    if (!enabled) return

    const handlePointer = (event) => {
      const inside = refList.current.some((ref) => ref.current?.contains(event.target))
      if (!inside) callback.current(event)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') callback.current(event)
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('touchstart', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('touchstart', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [enabled])
}
