export const ONBOARDING_STEPS = [
  {
    id: 'account_created',
    title: 'Create your account',
    description: 'You joined PLG Engine',
    completed: true,
  },
  {
    id: 'first_event',
    title: 'Track your first event',
    description: 'Fire an event from the dashboard',
  },
  {
    id: 'first_flag',
    title: 'Create a feature flag',
    description: 'Set up your first feature flag',
  },
  {
    id: 'upgrade_plan',
    title: 'Upgrade your plan',
    description: 'Unlock more events and flags',
  },
]

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number]