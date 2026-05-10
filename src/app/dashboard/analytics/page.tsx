'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'

type AnalyticsData = {
  totalUsers: number
  totalEvents: number
  usersByPlan: { plan: string; _count: { plan: number } }[]
  eventsChartData: { date: string; events: number }[]
  usersChartData: { date: string; users: number }[]
  topEvents: { name: string; _count: { name: number } }[]
}

type Experiment = {
  id: string
  key: string
  name: string
  variants: string[]
  status: string
  assignments: { variant: string }[]
}

export default function AnalyticsPage() {
  const { status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [loading, setLoading] = useState(true)
  const [newExpKey, setNewExpKey] = useState('')
  const [newExpName, setNewExpName] = useState('')
  const [newExpVariants, setNewExpVariants] = useState('control,variant_a')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData()
    }
  }, [status])

  async function fetchData() {
    try {
      const [analyticsRes, experimentsRes] = await Promise.all([
        fetch('/api/analytics/overview'),
        fetch('/api/analytics/experiments'),
      ])
      const analyticsData = await analyticsRes.json()
      const experimentsData = await experimentsRes.json()
      setData(analyticsData)
      setExperiments(experimentsData.experiments ?? [])
    } catch (e) {
      console.error('Fetch error:', e)
    } finally {
      setLoading(false)
    }
  }

  async function createExperiment() {
    if (!newExpKey || !newExpName || !newExpVariants) {
      setError('All fields are required')
      return
    }
    setCreating(true)
    setError('')

    const variants = newExpVariants.split(',').map(v => v.trim())

    const res = await fetch('/api/analytics/experiments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: newExpKey.toLowerCase().replace(/\s+/g, '_'),
        name: newExpName,
        variants,
      }),
    })

    const resData = await res.json()

    if (!res.ok) {
      setError(resData.error)
      setCreating(false)
      return
    }

    await fetchData()
    setNewExpKey('')
    setNewExpName('')
    setNewExpVariants('control,variant_a')
    setCreating(false)
  }

  function formatDate(dateStr: string) {
    const date = new Date(dateStr)
    return `${date.getMonth() + 1}/${date.getDate()}`
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading analytics...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <div className="w-7 h-7 bg-blue-600 rounded-lg" />
        <span className="font-semibold text-gray-900">PLG Engine</span>
        <span className="text-gray-300">|</span>
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">
          Dashboard
        </Link>
        <span className="text-sm text-blue-600 font-medium">Analytics</span>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">
            Cohort data, event trends, and A/B experiments.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total users', value: data?.totalUsers ?? 0 },
            { label: 'Total events', value: data?.totalEvents ?? 0 },
            {
              label: 'Pro users',
              value: data?.usersByPlan.find(p => p.plan === 'PRO')?._count.plan ?? 0,
            },
            {
              label: 'Free users',
              value: data?.usersByPlan.find(p => p.plan === 'FREE')?._count.plan ?? 0,
            },
          ].map(card => (
            <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-6">Events — last 14 days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data?.eventsChartData ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                labelFormatter={v => `Date: ${v}`}
                formatter={(v: any) => [v, 'Events']}
              />
              <Line type="monotone" dataKey="events" stroke="#2563eb" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-6">New users — last 14 days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.usersChartData ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                labelFormatter={v => `Date: ${v}`}
                formatter={(v: any) => [v, 'New users']}
              />
              <Bar dataKey="users" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-4">Top events</h2>
          {data?.topEvents.length === 0 ? (
            <p className="text-sm text-gray-400">No events yet.</p>
          ) : (
            <div className="space-y-3">
              {data?.topEvents.map(event => {
                const max = data.topEvents[0]._count.name
                const pct = Math.round((event._count.name / max) * 100)
                return (
                  <div key={event.name} className="flex items-center gap-3">
                    <code className="text-sm text-gray-700 bg-gray-50 px-2 py-1 rounded min-w-48">
                      {event.name}
                    </code>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm text-gray-500 min-w-8 text-right">
                      {event._count.name}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-medium text-gray-900 mb-4">A/B experiments</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              type="text"
              placeholder="Experiment key (e.g. cta_button)"
              value={newExpKey}
              onChange={e => setNewExpKey(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Display name"
              value={newExpName}
              onChange={e => setNewExpName(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Variants (comma separated)"
              value={newExpVariants}
              onChange={e => setNewExpVariants(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button
            onClick={createExperiment}
            disabled={creating}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition mb-6"
          >
            {creating ? 'Creating...' : 'Create experiment'}
          </button>

          {experiments.length === 0 ? (
            <p className="text-sm text-gray-400">No experiments yet — create your first one above.</p>
          ) : (
            <div className="space-y-4">
              {experiments.map(exp => {
                const variantCounts: Record<string, number> = {}
                exp.variants.forEach((v: string) => (variantCounts[v] = 0))
                exp.assignments.forEach((a: { variant: string }) => {
                  variantCounts[a.variant] = (variantCounts[a.variant] ?? 0) + 1
                })
                const total = exp.assignments.length
                return (
                  <div key={exp.id} className="border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <code className="text-sm bg-gray-100 px-2 py-0.5 rounded text-gray-800">
                        {exp.key}
                      </code>
                      <span className="text-sm text-gray-600">{exp.name}</span>
                      <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        {exp.status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {exp.variants.map((variant: string) => {
                        const count = variantCounts[variant] ?? 0
                        const pct = total > 0 ? Math.round((count / total) * 100) : 0
                        return (
                          <div key={variant} className="flex items-center gap-3">
                            <span className="text-sm text-gray-600 min-w-28">{variant}</span>
                            <div className="flex-1 bg-gray-100 rounded-full h-2">
                              <div
                                className="bg-blue-500 h-2 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-500 min-w-16 text-right">
                              {count} ({pct}%)
                            </span>
                          </div>
                        )
                      })}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">{total} total assignments</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}