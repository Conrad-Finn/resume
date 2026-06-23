import { db } from '@/db'
import { dailyUsage, users } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { cookies } from 'next/headers'
import type { UsageLimitResult } from '@/shared/types'

const GUEST_DAILY_LIMIT = 3
const FREE_DAILY_LIMIT = 10
const TODAY = () => new Date().toISOString().split('T')[0]

async function getGuestUsage(): Promise<number> {
  const cookieStore = await cookies()
  const count = cookieStore.get(`guest_usage_${TODAY()}`)?.value
  return count ? parseInt(count, 10) : 0
}

async function setGuestUsage(count: number): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(`guest_usage_${TODAY()}`, String(count), {
    expires: new Date(new Date().setHours(23, 59, 59, 999)),
    httpOnly: true,
  })
}

export async function checkUsageLimit(
  userId: string | null
): Promise<UsageLimitResult> {
  if (!userId) {
    const count = await getGuestUsage()
    return {
      allowed: count < GUEST_DAILY_LIMIT,
      remaining: Math.max(0, GUEST_DAILY_LIMIT - count),
      plan: 'guest',
    }
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId))
  if (!user) {
    return { allowed: false, remaining: 0, plan: 'free' }
  }

  if (user.plan === 'pro') {
    return { allowed: true, remaining: -1, plan: 'pro' }
  }

  const [usage] = await db
    .select()
    .from(dailyUsage)
    .where(and(eq(dailyUsage.userId, userId), eq(dailyUsage.date, TODAY())))

  const count = usage?.count ?? 0
  return {
    allowed: count < FREE_DAILY_LIMIT,
    remaining: Math.max(0, FREE_DAILY_LIMIT - count),
    plan: 'free',
  }
}

export async function decrementUsage(userId: string | null): Promise<void> {
  if (!userId) {
    const count = await getGuestUsage()
    await setGuestUsage(count + 1)
    return
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId))
  if (!user || user.plan === 'pro') return

  // Upsert：原子操作，避免并发冲突
  await db
    .insert(dailyUsage)
    .values({ userId, date: TODAY(), count: 1 })
    .onConflictDoUpdate({
      target: [dailyUsage.userId, dailyUsage.date],
      set: { count: sql`${dailyUsage.count} + 1` },
    })
}
