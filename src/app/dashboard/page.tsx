'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { track } from '@/lib/track'
import Link from 'next/link'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [tracked, setTracked] = useState<string[]>([])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      track('dashboard_viewed')
    }
  }, [status])

  async function handleTrack(eventName: string) {
    await track(eventName, { source: 'dashboard' })
    setTracked(prev => [...prev, eventName])
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (status === 'unauthenticated') return null

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg" />
          <span className="font-semibold text-gray-900">PLG Engine</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{session?.user?.email}</span>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
            {session?.user?.plan ?? 'FREE'}
          </span>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-sm text-gray-500 hover:text-gray-900 transition"
          >
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Welcome, {session?.user?.name} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            Your PLG Engine dashboard — events are being tracked in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Plan', value: session?.user?.plan ?? 'FREE' },
            { label: 'Events fired', value: tracked.length.toString() },
            { label: 'Status', value: 'Active' },
          ].map(card => (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-1">Event tracker</h2>
          <p className="text-sm text-gray-500 mb-4">
            Click any button to fire a real event — it gets saved to your database instantly.
          </p>
          <div className="flex gap-3 flex-wrap">
            {[
              { label: 'Track button click', event: 'button_clicked' },
              { label: 'View features', event: 'features_viewed' },
              { label: 'Upgrade clicked', event: 'upgrade_clicked' },
              { label: 'Export data', event: 'export_clicked' },
            ].map(btn => (
              <button
                key={btn.label}
                onClick={() => handleTrack(btn.event)}
                className="bg-gray-100 hover:bg-blue-50 hover:text-blue-700 text-gray-700 text-sm px-4 py-2 rounded-lg transition border border-transparent hover:border-blue-200"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {tracked.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="font-medium text-gray-900 mb-3">Events fired this session</h2>
            <div className="space-y-2">
              {tracked.map((e, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <code className="text-sm text-gray-700 bg-gray-50 px-2 py-1 rounded">
                    {e}
                  </code>
                  <span className="text-xs text-gray-400">saved to database</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-medium text-gray-900 mb-3">Phase 02 — Feature flags</h2>
          <p className="text-sm text-gray-500 mb-4">
            Create and manage feature flags with hash-based rollouts.
          </p>
          <Link
            href="/dashboard/flags"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition inline-block"
          >
            Open flag manager →
          </Link>
        </div>
      </main>
    </div>
  )
}