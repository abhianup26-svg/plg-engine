'use client'

import { useState, useEffect } from 'react'

export function useFlags() {
  const [flags, setFlags] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/flags')
      .then(res => res.json())
      .then(data => {
        setFlags(data.flags ?? {})
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function isEnabled(flagKey: string): boolean {
    return flags[flagKey] ?? false
  }

  return { flags, loading, isEnabled }
}