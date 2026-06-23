# cog.md — AI 简历优化工具实体模型

<cog>
本系统包括以下关键实体：
- analysis-session：一次简历分析会话（核心业务实体）
- jd：职位描述（输入，不持久化内容）
- resume：简历内容（输入，不持久化内容）
- analysis-result：AI 分析结果（含 match_score / highlights / gaps / rewrites）
- user：使用者（游客 / 注册 / 付费三种状态）
- daily-usage：每日使用次数记录（次数限制逻辑的数据基础）
</cog>

<analysis-session>
- 唯一编码：sess_<timestamp>_<userId>（如 sess_1718000000_u001；游客用 sess_1718000000_guest）
- 常见分类：匿名分析（游客，不可保存历史）；登录分析（可查历史）
- 关键字段：id / user_id（可 null） / jd_hash / match_score / created_at
- 注意：不存 JD 和简历原文（隐私约束 C1）
</analysis-session>

<jd>
- 唯一编码：MD5(content)，相同 JD 可复用分析结果（缓存优化）
- 常见分类：技术岗（开发/算法/架构）；产品岗（PM/运营）；商业岗（销售/BD）
- 关键字段：hash / content（仅在内存中，不持久化）
</jd>

<resume>
- 唯一编码：每次粘贴时生成临时 ID，不持久化
- 常见分类：应届生简历；3-5 年经验；10 年+ 经验
- 关键字段：content（仅在内存中）
</resume>

<analysis-result>
- 唯一编码：对应 analysis-session.id
- 关键字段：match_score (0-100) / highlights (≤5条) / gaps (≤5条) / rewrites (≤4条)
- 常见分类：匹配度高（>70%）；匹配度中（40-70%）；匹配度低（<40%）
</analysis-result>

<user>
- 唯一编码：注册邮箱（Better Auth 管理，密码 bcrypt 存储）
- 常见分类：guest（游客，每日 3 次）；free（注册，每日 10 次）；pro（付费，无限次）
- 关键字段：id / email / plan / daily_limit / created_at
</user>

<daily-usage>
- 唯一编码：user_id + date 联合唯一
- 关键字段：user_id / date / count
- 游客用 IP+日期 key（存 localStorage，不在服务器端记录）
</daily-usage>

<rel>
- analysis-session → jd：多对一（同一个 JD 可能被多次分析）
- analysis-session → resume：多对一（同一份简历投不同 JD）
- analysis-session → analysis-result：一对一
- user → analysis-session：一对多（游客 user_id = null）
- user → daily-usage：一对多（每天一条）
</rel>

---

## 数据库 Schema（Drizzle ORM + Neon PostgreSQL）

```typescript
import { pgTable, text, integer, timestamp, date } from 'drizzle-orm/pg-core'

// users 表（Better Auth 核心表，扩展 plan 字段）
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified'),
  createdAt: timestamp('created_at').defaultNow(),
  plan: text('plan').default('free').notNull(),    // free | pro
  dailyLimit: integer('daily_limit').default(10).notNull(),
})

// analysis_sessions 表（只存元信息，不存内容）
export const analysisSessions = pgTable('analysis_sessions', {
  id: text('id').primaryKey(),                     // sess_timestamp_userId
  userId: text('user_id'),                         // null = 游客
  jdHash: text('jd_hash').notNull(),              // MD5，用于缓存相同 JD
  matchScore: integer('match_score').notNull(),    // 0-100
  createdAt: timestamp('created_at').defaultNow(),
  // 不存 JD 内容和简历内容（C1 约束）
})

// daily_usage 表（次数控制）
export const dailyUsage = pgTable('daily_usage', {
  userId: text('user_id').notNull(),
  date: date('date').notNull(),
  count: integer('count').default(0).notNull(),
}, (table) => ({
  pk: primaryKey(table.userId, table.date),
}))
```
