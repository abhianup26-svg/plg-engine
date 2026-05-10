'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'

const PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    priceId: null as string | null,
    limits: { events: 1000, flags: 5, experiments: 1 },
  },
  PRO: {
    name: 'Pro',
    price: 9.99,
    priceId: 'price_1TVTf91YJk3lAVOyGYZNgOQN' as string | null,
    limits: { events: 50000, flags: 50, experiments: 10 },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 49.99,
    priceId: 'price_1TVTfg1YJk3lAVOyZ0VtFGsL' as string | null,
    limits: { events: -1, flags: -1, experiments: -1 },
  },
}

function BillingContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (searchParams.get('success')) {
      setMessage('Payment successful! Your plan has been upgraded.')
    }
    if (searchParams.get('cancelled')) {
      setMessage('Payment cancelled. No charges were made.')
    }
  }, [searchParams])

  async function handleUpgrade(priceId: string, planName: string) {
    setLoading(planName)
    const res = await fetch('/api/billing/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId }),
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      setMessage('Something went wrong. Please try again.')
      setLoading(null)
    }
  }

  async function handlePortal() {
    setLoading('portal')
    const res = await fetch('/api/billing/portal', { method: 'POST' })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      setMessage('No billing account found. Subscribe to a plan first.')
      setLoading(null)
    }
  }

  const currentPlan = session?.user?.plan ?? 'FREE'

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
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
        <span className="text-sm text-blue-600 font-medium">Billing</span>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Billing & plans</h1>
          <p className="text-gray-500 mt-1">
            You are on the{' '}
            <span className="font-medium text-blue-600">{currentPlan}</span> plan.
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 p-4 rounded-xl text-sm font-medium ${
              message.includes('successful')
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
            }`}
          >
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Object.entries(PLANS).map(([key, plan]) => {
            const isCurrentPlan = currentPlan === key
            return (
              <div
                key={key}
                className={`bg-white rounded-xl border p-6 ${
                  isCurrentPlan
                    ? 'border-blue-500 ring-2 ring-blue-100'
                    : 'border-gray-200'
                }`}
              >
                {isCurrentPlan && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium mb-3 inline-block">
                    Current plan
                  </span>
                )}
                <h2 className="text-lg font-semibold text-gray-900">{plan.name}</h2>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  ${plan.price}
                  <span className="text-sm font-normal text-gray-500">/mo</span>
                </p>

                <ul className="mt-4 space-y-2 mb-6">
                  <li className="text-sm text-gray-600">
                    {plan.limits.events === -1
                      ? 'Unlimited'
                      : plan.limits.events.toLocaleString()}{' '}
                    events/mo
                  </li>
                  <li className="text-sm text-gray-600">
                    {plan.limits.flags === -1 ? 'Unlimited' : plan.limits.flags} feature flags
                  </li>
                  <li className="text-sm text-gray-600">
                    {plan.limits.experiments === -1
                      ? 'Unlimited'
                      : plan.limits.experiments}{' '}
                    experiments
                  </li>
                </ul>

                {!isCurrentPlan && plan.priceId && (
                  <button
                    onClick={() => handleUpgrade(plan.priceId!, plan.name)}
                    disabled={loading === plan.name}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    {loading === plan.name
                      ? 'Redirecting...'
                      : `Upgrade to ${plan.name}`}
                  </button>
                )}

                {isCurrentPlan && key !== 'FREE' && (
                  <button
                    onClick={handlePortal}
                    disabled={loading === 'portal'}
                    className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition"
                  >
                    {loading === 'portal' ? 'Loading...' : 'Manage subscription'}
                  </button>
                )}

                {isCurrentPlan && key === 'FREE' && (
                  <div className="w-full bg-gray-100 text-gray-500 py-2 rounded-lg text-sm font-medium text-center">
                    Current plan
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-medium text-gray-900 mb-2">Test payment</h2>
          <p className="text-sm text-gray-500">
            Use test card{' '}
            <code className="bg-gray-100 px-1 py-0.5 rounded">
              4242 4242 4242 4242
            </code>{' '}
            with any future expiry and any CVC to simulate a payment.
          </p>
        </div>
      </main>
    </div>
  )
}

export default function BillingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <BillingContent />
    </Suspense>
  )
}