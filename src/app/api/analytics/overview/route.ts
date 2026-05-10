import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const totalUsers = await prisma.user.count()
    const totalEvents = await prisma.event.count()

    const usersByPlan = await prisma.user.groupBy({
      by: ['plan'],
      _count: { plan: true },
    })

    const fourteenDaysAgo = new Date()
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14)

    const recentEvents = await prisma.event.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, name: true },
      orderBy: { createdAt: 'asc' },
    })

    const eventsByDay: Record<string, number> = {}
    recentEvents.forEach(event => {
      const day = event.createdAt.toISOString().split('T')[0]
      eventsByDay[day] = (eventsByDay[day] ?? 0) + 1
    })

    const eventsChartData = []
    for (let i = 13; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const day = date.toISOString().split('T')[0]
      eventsChartData.push({ date: day, events: eventsByDay[day] ?? 0 })
    }

    const recentUsers = await prisma.user.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    })

    const usersByDay: Record<string, number> = {}
    recentUsers.forEach(user => {
      const day = user.createdAt.toISOString().split('T')[0]
      usersByDay[day] = (usersByDay[day] ?? 0) + 1
    })

    const usersChartData = []
    for (let i = 13; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const day = date.toISOString().split('T')[0]
      usersChartData.push({ date: day, users: usersByDay[day] ?? 0 })
    }

    const topEvents = await prisma.event.groupBy({
      by: ['name'],
      _count: { name: true },
      orderBy: { _count: { name: 'desc' } },
      take: 5,
    })

    return NextResponse.json({
      totalUsers,
      totalEvents,
      usersByPlan,
      eventsChartData,
      usersChartData,
      topEvents,
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}