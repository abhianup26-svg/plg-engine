'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

type Flag = {
  id: string
  key: string
  name: string
  enabled: boolean
  rolloutPct: number
  createdAt: string
}

export default function FlagsPage() {
  const { status } = useSession()
  const router = useRouter()
  const [flags, setFlags] = useState<Flag[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [newName, setNewName] = useState('')
  const [newRollout, setNewRollout] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    fetchFlags()
  }, [])

  async function fetchFlags() {
    try {
      const res = await fetch('/api/admin/flags')
      const data = await res.json()
      const raw = Array.isArray(data.flags)
        ? data.flags
        : Array.isArray(data)
        ? data
        : []
      setFlags(raw.filter((f: any) => f && f.id && f.key))
    } catch (e) {
      console.error('fetchFlags error', e)
      setFlags([])
    } finally {
      setLoading(false)
    }
  }

  async function createFlag() {
    if (!newKey || !newName) {
      setError('Key and name are required')
      return
    }
    setCreating(true)
    setError('')

    const res = await fetch('/api/admin/flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: newKey.toLowerCase().replace(/\s+/g, '_'),
        name: newName,
        rolloutPct: newRollout,
        enabled: true,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error)
      setCreating(false)
      return
    }

    await fetchFlags()
    setNewKey('')
    setNewName('')
    setNewRollout(0)
    setCreating(false)
  }

  async function toggleFlag(flag: Flag) {
    const res = await fetch(`/api/admin/flags/${flag.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !flag.enabled }),
    })
    const data = await res.json()
    if (res.ok) {
      await fetchFlags()
    }
  }

  async function updateRollout(flag: Flag, pct: number) {
    const res = await fetch(`/api/admin/flags/${flag.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rolloutPct: pct }),
    })
    if (res.ok) {
      await fetchFlags()
    }
  }

  async function deleteFlag(id: string) {
    await fetch(`/api/admin/flags/${id}`, { method: 'DELETE' })
    await fetchFlags()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-7 h-7 bg-blue-600 rounded-lg" />
          <span className="font-semibold text-gray-900">PLG Engine</span>
          <span className="text-gray-300">|</span>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">
            Dashboard
          </Link>
          <span className="text-sm text-blue-600 font-medium">Feature Flags</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Feature flags</h1>
          <p className="text-gray-500 mt-1">
            Control features with hash-based deterministic rollouts — no redeployment needed.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-4">Create new flag</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <input
              type="text"
              placeholder="Flag key (e.g. new_dashboard)"
              value={newKey}
              onChange={e => setNewKey(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Display name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 whitespace-nowrap">
                Rollout: {newRollout}%
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={newRollout}
                onChange={e => setNewRollout(Number(e.target.value))}
                className="flex-1"
              />
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button
            onClick={createFlag}
            disabled={creating}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {creating ? 'Creating...' : 'Create flag'}
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-medium text-gray-900">
              All flags ({flags.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-6 text-center text-gray-400 text-sm">Loading...</div>
          ) : flags.length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-sm">
              No flags yet — create your first one above.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {flags.map(flag => (
                <div key={flag.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                        {flag.key}
                      </code>
                      <span className="text-sm text-gray-500">{flag.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">
                        Rollout: {flag.rolloutPct}%
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={flag.rolloutPct}
                        onChange={e => updateRollout(flag, Number(e.target.value))}
                        className="w-32"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        flag.enabled
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {flag.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <button
                      onClick={() => toggleFlag(flag)}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {flag.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => deleteFlag(flag.id)}
                      className="text-sm text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}