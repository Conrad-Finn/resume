/**
 * 接口契约 — AI 简历优化工具
 *
 * 维护者：管理部（Terminal A）
 * 规则：此文件各终端只读不改。变更必须向管理部申请，管理部评估影响后统一修改。
 *
 * Terminal B（前端 UI 部）：调用 analyzeResume / checkUsageLimit / decrementUsage
 * Terminal C（AI 后端部）：实现 analyzeResume
 * Terminal D（数据库认证部）：实现 checkUsageLimit / decrementUsage
 */

// ─── 核心数据实体（来自 cog.md）────────────────────────────────────────────

export interface User {
  id: string
  email: string
  plan: 'free' | 'pro'
  dailyLimit: number           // free=10, pro=unlimited(-1)
  createdAt: Date
}

export interface AnalysisSession {
  id: string                   // sess_<timestamp>_<userId>
  userId: string | null        // null = 游客
  jdHash: string               // MD5(jd content)
  matchScore: number           // 0-100
  createdAt: Date
}

// ─── AI 分析结果类型 ──────────────────────────────────────────────────────

export interface Highlight {
  point: string                // 简历中与 JD 高度匹配的内容
  jdRequirement: string        // 对应 JD 中的具体要求
}

export interface Gap {
  requirement: string          // JD 要求但简历缺失的内容
  importance: 'high' | 'medium' | 'low'
  suggestion: string           // 如何补充这个缺口的具体建议
}

export interface Rewrite {
  original: string             // 简历中需要改进的原句
  improved: string             // 改写后的版本
  reason: string               // 为什么这样改
}

// ─── analyzeResume（Terminal C 实现，Terminal B 调用）────────────────────

export type AnalysisResult = {
  success: true
  matchScore: number           // 0-100
  highlights: Highlight[]      // 最多 5 条
  gaps: Gap[]                  // 最多 5 条
  rewrites: Rewrite[]          // 最多 4 条
  sessionId: string            // analysis_sessions.id，用于结果页 URL
}

export type AnalysisError = {
  success: false
  error: 'timeout' | 'rate_limit' | 'invalid_input' | 'api_error'
  message: string
}

/**
 * 分析简历与 JD 的匹配度
 * @param jd      职位描述全文
 * @param resume  简历全文
 * @param userId  null = 游客；字符串 = 注册用户 ID
 *
 * 实现者（Terminal C）注意：
 * - 调用前不需要校验次数（由 Server Action 内部先调 checkUsageLimit）
 * - 超时 30s 返回 AnalysisError{ error: 'timeout' }，不抛异常
 * - USE_MOCK=true 时直接返回 MOCK_ANALYSIS，不调用真实 API
 * - 成功后调用 decrementUsage，失败/超时不扣次数
 */
export declare function analyzeResume(
  jd: string,
  resume: string,
  userId: string | null
): Promise<AnalysisResult | AnalysisError>

// ─── checkUsageLimit（Terminal D 实现，Terminal B/C 调用）───────────────

export type UsageLimitResult = {
  allowed: boolean
  remaining: number            // 今日剩余次数；-1 = 无限（pro 用户）
  plan: 'guest' | 'free' | 'pro'
}

/**
 * 检查用户今日是否还有分析次数
 * @param userId  null = 游客（游客用 cookie/localStorage 追踪，实现见 Terminal D）
 *
 * 实现者（Terminal D）注意：
 * - 游客（userId=null）：每日限 3 次，用 cookie 追踪（key: guest_usage_date + guest_usage_count）
 * - free 用户：查 daily_usage 表
 * - pro 用户：allowed 永远为 true，remaining 返回 -1
 */
export declare function checkUsageLimit(
  userId: string | null
): Promise<UsageLimitResult>

// ─── decrementUsage（Terminal D 实现，Terminal C 调用）──────────────────

/**
 * 扣减一次使用次数（仅在 AI 分析成功后调用）
 * @param userId  null = 游客
 *
 * 实现者（Terminal D）注意：
 * - 游客：更新 cookie 计数
 * - free 用户：daily_usage 表 count +1；如果今日没有记录则先插入
 * - pro 用户：无需扣减，直接返回
 * - 此函数失败不影响前端展示结果（fire-and-forget 可接受）
 */
export declare function decrementUsage(
  userId: string | null
): Promise<void>

// ─── UI 状态类型（Terminal B 内部使用）─────────────────────────────────

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: AnalysisResult }
  | { status: 'error'; error: AnalysisError }

export type UsageState = {
  remaining: number            // -1 = 无限
  plan: 'guest' | 'free' | 'pro'
  showUpgradeModal: boolean
}
