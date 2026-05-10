import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const eventNames = [
  'dashboard_viewed',
  'button_clicked',
  'features_viewed',
  'upgrade_clicked',
  'upgrade_modal_shown',
  'export_clicked',
  'user_signed_up',
  'flag_created',
  'flag_toggled',
]

function randomDate(daysAgo: number): Date {
  const date = new Date()
  date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo))
  date.setHours(Math.floor(Math.random() * 24))
  date.setMinutes(Math.floor(Math.random() * 60))
  return date
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing data
  await prisma.experimentAssignment.deleteMany()
  await prisma.experiment.deleteMany()
  await prisma.event.deleteMany()
  await prisma.subscription.deleteMany()
  await prisma.featureFlag.deleteMany()
  await prisma.user.deleteMany()

  console.log('✓ Cleared existing data')

  // Create demo users
  const hashedPassword = await bcrypt.hash('demo123456', 12)

  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Abhishek Kumar',
        email: 'abhishek@demo.com',
        password: hashedPassword,
        plan: 'PRO',
        createdAt: randomDate(30),
      },
    }),
    prisma.user.create({
      data: {
        name: 'Priya Sharma',
        email: 'priya@demo.com',
        password: hashedPassword,
        plan: 'FREE',
        createdAt: randomDate(25),
      },
    }),
    prisma.user.create({
      data: {
        name: 'Rahul Verma',
        email: 'rahul@demo.com',
        password: hashedPassword,
        plan: 'FREE',
        createdAt: randomDate(20),
      },
    }),
    prisma.user.create({
      data: {
        name: 'Sneha Patel',
        email: 'sneha@demo.com',
        password: hashedPassword,
        plan: 'ENTERPRISE',
        createdAt: randomDate(15),
      },
    }),
    prisma.user.create({
      data: {
        name: 'Arjun Singh',
        email: 'arjun@demo.com',
        password: hashedPassword,
        plan: 'PRO',
        createdAt: randomDate(10),
      },
    }),
  ])

  console.log(`✓ Created ${users.length} demo users`)

  // Create events for each user
  const allEvents = []
  for (const user of users) {
    const eventCount = Math.floor(Math.random() * 50) + 20
    for (let i = 0; i < eventCount; i++) {
      allEvents.push({
        userId: user.id,
        name: randomItem(eventNames),
        properties: { source: randomItem(['dashboard', 'email', 'direct']) },
        createdAt: randomDate(14),
      })
    }
  }

  await prisma.event.createMany({ data: allEvents })
  console.log(`✓ Created ${allEvents.length} events`)

  // Create feature flags
  const flags = await Promise.all([
    prisma.featureFlag.create({
      data: {
        key: 'new_dashboard',
        name: 'New Dashboard UI',
        enabled: true,
        rolloutPct: 50,
      },
    }),
    prisma.featureFlag.create({
      data: {
        key: 'ai_assistant',
        name: 'AI Assistant',
        enabled: true,
        rolloutPct: 25,
      },
    }),
    prisma.featureFlag.create({
      data: {
        key: 'dark_mode',
        name: 'Dark Mode',
        enabled: false,
        rolloutPct: 0,
      },
    }),
  ])

  console.log(`✓ Created ${flags.length} feature flags`)

  // Create experiments
  const experiment = await prisma.experiment.create({
    data: {
      key: 'cta_button_test',
      name: 'CTA Button Test',
      variants: ['control', 'variant_a', 'variant_b'],
      status: 'active',
    },
  })

  // Assign users to experiment
  const variants = ['control', 'variant_a', 'variant_b']
  for (const user of users) {
    await prisma.experimentAssignment.create({
      data: {
        userId: user.id,
        experimentId: experiment.id,
        variant: randomItem(variants),
      },
    })
  }

  console.log('✓ Created experiment with assignments')
  console.log('✅ Seeding complete!')
  console.log('')
  console.log('Demo login credentials:')
  console.log('  Email: abhishek@demo.com')
  console.log('  Password: demo123456')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())