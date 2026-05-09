import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { getAllFlagsForUser } from '@/lib/flags'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const flags = await getAllFlagsForUser(session.user.id)
    return NextResponse.json({ flags })
  } catch (error) {
    console.error('Flags error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}