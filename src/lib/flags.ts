import { prisma } from './prisma'
import murmurhash from 'murmurhash'

export async function evaluateFlag(
  flagKey: string,
  userId: string
): Promise<boolean> {
  try {
    const flag = await prisma.featureFlag.findUnique({
      where: { key: flagKey },
    })

    if (!flag) return false
    if (!flag.enabled) return false
    if (flag.rolloutPct === 100) return true
    if (flag.rolloutPct === 0) return false

    // Hash-based deterministic rollout
    // Same user always gets same result
    const hash = murmurhash.v3(`${userId}-${flagKey}`) % 100
    return hash < flag.rolloutPct
  } catch (error) {
    console.error('Flag evaluation error:', error)
    return false
  }
}

export async function getAllFlagsForUser(
  userId: string
): Promise<Record<string, boolean>> {
  try {
    const flags = await prisma.featureFlag.findMany()
    const result: Record<string, boolean> = {}

    for (const flag of flags) {
      if (!flag.enabled) {
        result[flag.key] = false
        continue
      }
      if (flag.rolloutPct === 100) {
        result[flag.key] = true
        continue
      }
      if (flag.rolloutPct === 0) {
        result[flag.key] = false
        continue
      }
      const hash = murmurhash.v3(`${userId}-${flag.key}`) % 100
      result[flag.key] = hash < flag.rolloutPct
    }

    return result
  } catch (error) {
    console.error('Get all flags error:', error)
    return {}
  }
}