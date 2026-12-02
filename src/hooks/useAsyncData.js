import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Runs `fetcher` whenever `key` changes. Previous data stays visible while
// the next request is loading, so screens don't flash back to skeletons.
export function useAsyncData(fetcher, key) {
  const fetcherRef = useRef(fetcher)
  const [state, setState] = useState({ key: null, data: undefined, error: null })

  useLayoutEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    let active = true
    fetcherRef.current().then(
      (data) => active && setState({ key, data, error: null }),
      (error) => active && setState((prev) => ({ key, data: prev.data, error })),
    )
    return () => {
      active = false
    }
  }, [key])

  return { data: state.data, error: state.error, loading: state.key !== key }
}
