import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
})

export const PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    priceId: null,
    limits: {
      events: 1000,
      flags: 5,
      experiments: 1,
    },
  },
  PRO: {
    name: 'Pro',
    price: 9.99,
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    limits: {
      events: 50000,
      flags: 50,
      experiments: 10,
    },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 49.99,
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID,
    limits: {
      events: -1,
      flags: -1,
      experiments: -1,
    },
  },
}