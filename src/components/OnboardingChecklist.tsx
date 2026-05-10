'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { ONBOARDING_STEPS } from '@/lib/onboarding'

type CompletedMap = Record<string, boolean>

export function OnboardingChecklist() {
  const { status } = useSession()
  const [completed, setCompleted] = useState<CompletedMap>({})
  const [percentage, setPercentage] = useState(0)
  const [completedSteps, setCompletedSteps] = useState(0)
  const [totalSteps, setTotalSteps] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/onboarding')
        .then(res => res.json())
        .then(data => {
          setCompleted(data.completed ?? {})
          setPercentage(data.percentage ?? 0)
          setCompletedSteps(data.completedSteps ?? 0)
          setTotalSteps(data.totalSteps ?? 0)
          setLoading(false)
        })
        .catch(() => setLoading(false))
    }
  }, [status])

  if (loading || dismissed || percentage === 100) return null

  const stepLinks: Record<string, string> = {
    first_event: '/dashboard',
    first_flag: '/dashboard/flags',
    upgrade_plan: '/dashboard/billing',
  }

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-6 mb-6 relative">
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg"
      >
        ×
      </button>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-medium text-gray-900">Getting started</h2>
          <p className="text-sm text-gray-500">
            {completedSteps} of {totalSteps} steps completed
          </p>
        </div>
        <div className="text-2xl font-bold text-blue-600">{percentage}%</div>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-2 mb-6">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="space-y-3">
        {ONBOARDING_STEPS.map(step => {
          const isDone = completed[step.id] ?? false
          const link = stepLinks[step.id]

          return (
            <div key={step.id} className="flex items-center gap-3">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  isDone
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-400 border border-gray-200'
                }`}
              >
                {isDone ? '✓' : ''}
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    isDone ? 'line-through text-gray-400' : 'text-gray-900'
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-xs text-gray-500">{step.description}</p>
              </div>
              {!isDone && link && (
                <Link
                  href={link}
                  className="text-xs text-blue-600 hover:underline flex-shrink-0"
                >
                  Do it →
                </Link>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}