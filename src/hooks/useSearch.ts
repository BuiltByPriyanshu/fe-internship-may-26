import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Incrementing request ID — used to discard stale responses.
  // Every new search bumps this; the closure captures the value at call time
  // and only commits results if it still matches the latest.
  const requestIdRef = useRef(0)

  useEffect(() => {
    // Bump the request counter. Any in-flight request with a lower ID is stale.
    const currentId = ++requestIdRef.current

    setError(null)

    // Debounce: wait 300 ms before firing the search
    const timer = setTimeout(async () => {
      setIsLoading(true)

      try {
        const data = await searchItems(query)

        // Stale-response prevention: only commit if this is still the latest request
        if (currentId === requestIdRef.current) {
          setResults(data)
          setIsLoading(false)
        }
      } catch (err) {
        if (currentId === requestIdRef.current) {
          setError(err instanceof Error ? err.message : 'Something went wrong')
          setIsLoading(false)
        }
      }
    }, 300)

    // Cleanup: cancel the pending timer on the next keystroke or unmount
    return () => {
      clearTimeout(timer)
    }
  }, [query])

  return { query, setQuery, results, isLoading, error }
}
