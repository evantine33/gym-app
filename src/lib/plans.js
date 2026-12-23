// Pricing tiers shown on /pricing. Edit prices / limits / features here.
export const TRIAL_DAYS = 14
export const PLANS = [
  { id: 'starter',   name: 'Starter',   price: 39,  members: 'Up to 30 members',  features: ['Unlimited programs & workouts', 'Gym-wide or individual programming', 'Community chat & messages'] },
  { id: 'growth',    name: 'Growth',    price: 79,  members: 'Up to 100 members', features: ['Everything in Starter', 'Benchmarks & leaderboards', 'Staff coach accounts'], popular: true },
  { id: 'pro',       name: 'Pro',       price: 149, members: 'Up to 300 members', features: ['Everything in Growth', 'Progress, health & nutrition tracking', 'Priority support'] },
  { id: 'unlimited', name: 'Unlimited', price: 249, members: 'Unlimited members', features: ['Everything in Pro', 'No member cap', 'Onboarding help'] },
]
