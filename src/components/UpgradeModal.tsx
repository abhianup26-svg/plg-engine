'use client'

import Link from 'next/link'

type Props = {
  isOpen: boolean
  onClose: () => void
  feature: string
}

export function UpgradeModal({ isOpen, onClose, feature }: Props) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-8 max-w-md w-full"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            🔒
          </div>
          <h2 className="text-xl font-semibold text-gray-900">
            Upgrade to unlock {feature}
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            This feature is available on the Pro plan. Upgrade now to get
            50,000 events/mo, 50 feature flags, and A/B testing.
          </p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="font-medium text-gray-900">Pro plan</span>
            <span className="font-bold text-gray-900">$9.99/mo</span>
          </div>
          <ul className="space-y-1.5">
            {[
              '50,000 events per month',
              '50 feature flags',
              '10 A/B experiments',
              'Priority support',
            ].map(item => (
              <li key={item} className="text-sm text-gray-600 flex items-center gap-2">
                <span className="text-green-500">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
          >
            Maybe later
          </button>
          <Link
            href="/dashboard/billing"
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition text-center"
          >
            Upgrade to Pro →
          </Link>
        </div>
      </div>
    </div>
  )
}