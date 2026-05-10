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

    const experiments = await prisma.experiment.findMany({
      include: {
        assignments: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ experiments })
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

    const { key, name, variants } = await req.json()

    if (!key || !name || !variants?.length) {
      return NextResponse.json(
        { error: 'Key, name and variants are required' },
        { status: 400 }
      )
    }

    const experiment = await prisma.experiment.create({
      data: {
        key,
        name,
        variants,
        status: 'active',
      },
    })

    return NextResponse.json({ experiment }, { status: 201 })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Experiment key already exists' },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}