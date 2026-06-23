import {
  pgTable, text, integer, timestamp, date, primaryKey, boolean
} from 'drizzle-orm/pg-core'

// Better Auth 核心表，扩展 plan + dailyLimit 字段
export const users = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  plan: text('plan', { enum: ['free', 'pro'] }).default('free').notNull(),
  dailyLimit: integer('daily_limit').default(10).notNull(),
})

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => users.id),
})

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => users.id),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
})

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at'),
  updatedAt: timestamp('updated_at'),
})

// 只存元信息，不存 JD/简历内容（C1 约束）
export const analysisSessions = pgTable('analysis_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  jdHash: text('jd_hash').notNull(),
  matchScore: integer('match_score').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

// 注册用户每日次数控制
export const dailyUsage = pgTable('daily_usage', {
  userId: text('user_id').notNull(),
  date: date('date').notNull(),
  count: integer('count').default(0).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.userId, table.date] }),
}))
