import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    const [eventCount, flagCount, user] = await Promise.all([
      prisma.event.count({ where: { userId } }),
      prisma.featureFlag.count(),
      prisma.user.findUnique({
        where: { id: userId },
        select: { plan: true },
      }),
    ])

    const completed = {
      account_created: true,
      first_event: eventCount > 0,
      first_flag: flagCount > 0,
      upgrade_plan: user?.plan !== 'FREE',
    }

    const totalSteps = Object.keys(completed).length
    const completedSteps = Object.values(completed).filter(Boolean).length
    const percentage = Math.round((completedSteps / totalSteps) * 100)

    return NextResponse.json({ completed, percentage, completedSteps, totalSteps })
  } catch (error) {
    console.error('Onboarding error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}