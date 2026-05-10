import { prisma } from './prisma'
import murmurhash from 'murmurhash'

export async function assignVariant(
  experimentKey: string,
  userId: string
): Promise<string | null> {
  try {
    const experiment = await prisma.experiment.findUnique({
      where: { key: experimentKey },
    })

    if (!experiment || experiment.status !== 'active') return null

    const variants = experiment.variants as string[]
    if (!variants.length) return null

    // Check if already assigned
    const existing = await prisma.experimentAssignment.findUnique({
      where: {
        userId_experimentId: {
          userId,
          experimentId: experiment.id,
        },
      },
    })

    if (existing) return existing.variant

    // Deterministic assignment via hash
    const hash = murmurhash.v3(`${userId}-${experimentKey}`) % variants.length
    const variant = variants[hash]

    await prisma.experimentAssignment.create({
      data: {
        userId,
        experimentId: experiment.id,
        variant,
      },
    })

    return variant
  } catch (error) {
    console.error('Experiment assignment error:', error)
    return null
  }
}