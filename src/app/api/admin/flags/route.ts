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

    const flags = await prisma.featureFlag.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ flags })
  } catch (error) {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { key, name, enabled, rolloutPct } = await req.json()

    if (!key || !name) {
      return NextResponse.json(
        { error: 'Key and name are required' },
        { status: 400 }
      )
    }

    const flag = await prisma.featureFlag.create({
      data: {
        key,
        name,
        enabled: enabled ?? false,
        rolloutPct: rolloutPct ?? 0,
      },
    })

    return NextResponse.json({ flag }, { status: 201 })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Flag key already exists' },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}