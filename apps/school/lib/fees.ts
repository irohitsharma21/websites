import { coachingPlans, feeGroupOf, oneTime, siblings, zones } from '@/content/school'

export interface FeeInput {
  cls: number
  isNew: boolean
  zone: string
  sib: string
  plan: string
}
export const defaultFee: FeeInput = { cls: 0, isNew: true, zone: 'none', sib: 'none', plan: 'none' }

export function estimate(input: FeeInput) {
  const g = feeGroupOf(input.cls)
  const zone = zones.find((z) => z.id === input.zone) ?? zones[0]
  const sib = siblings.find((x) => x.id === input.sib) ?? siblings[0]
  const coachingOk = input.cls >= 8
  const plan = (coachingOk ? coachingPlans.find((p) => p.id === input.plan) : null) ?? coachingPlans[0]
  const isNew = input.isNew && input.cls !== 12
  const tuition = g.tuition
  const concession = Math.round((tuition * sib.pct) / 100)
  const bus = zone.perTerm
  const coach = g.id === 'sec' ? plan.sec : g.id === 'mid' ? plan.mid : 0
  const perTerm = tuition - concession + bus + coach
  const annual = g.annual
  const once = isNew ? oneTime.admission + oneTime.deposit : 0
  const term1 = perTerm + annual + once
  const year = perTerm * 3 + annual + once
  const monthly = Math.round((perTerm * 3 + annual) / 12 / 10) * 10
  return { g, zone, sib, plan, isNew, coachingOk, tuition, concession, bus, coach, perTerm, annual, once, term1, year, monthly }
}
