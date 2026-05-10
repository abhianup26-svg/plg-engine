'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useState } from 'react'

type Props = {
  usedEvents: number
  limitEvents: number
}

export function UpgradeBanner({ usedEvents, limitEvents }: Props) {
  const { data: session } = useSession()
  const [dismissed, setDismissed] = useState(false)

  const plan = session?.user?.plan ?? 'FREE'
  const percentage = Math.round((usedEvents / limitEvents) * 100)

  if (plan !== 'FREE' || dismissed || percentage < 80) return null

  return (
    <div className={`rounded-xl p-4 mb-6 flex items-center justify-between gap-4 ${
      percentage >= 100
        ? 'bg-red-50 border border-red-200'
        : 'bg-yellow-50 border border-yellow-200'
    }`}>
      <div>
        <p className={`text-sm font-medium ${
          percentage >= 100 ? 'text-red-700' : 'text-yellow-700'
        }`}>
          {percentage >= 100
            ? '🚫 You have hit your event limit'
            : `⚠️ You have used ${percentage}% of your free events`}
        </p>
        <p className={`text-xs mt-0.5 ${
          percentage >= 100 ? 'text-red-600' : 'text-yellow-600'
        }`}>
          {usedEvents.toLocaleString()} / {limitEvents.toLocaleString()} events used this month
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => setDismissed(true)}
          className="text-xs text-gray-400 hover:text-gray-600"
        >
          Dismiss
        </button>
        <Link
          href="/dashboard/billing"
          className={`text-xs px-3 py-1.5 rounded-lg font-medium text-white ${
            percentage >= 100
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-yellow-600 hover:bg-yellow-700'
          }`}
        >
          Upgrade now →
        </Link>
      </div>
    </div>
  )
}