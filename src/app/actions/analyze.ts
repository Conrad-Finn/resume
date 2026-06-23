'use server'

import { generateObject } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'

const minimax = createOpenAI({
  baseURL: 'https://api.minimax.chat/v1',
  apiKey: process.env.MINIMAX_API_KEY ?? '',
})
import { z } from 'zod'
import { MOCK_ANALYSIS } from '@/lib/ai/mock'
import { ANALYSIS_SYSTEM_PROMPT } from '@/lib/ai/prompts'
import type { AnalysisResult, AnalysisError } from '@/shared/types'

import { checkUsageLimit, decrementUsage } from '@/lib/usage'

const AnalysisSchema = z.object({
  match_score: z.number().min(0).max(100).transform(v => Math.min(100, Math.max(0, v))),
  highlights: z
    .array(
      z.object({
        point: z.string(),
        jd_requirement: z.string(),
      })
    )
    .max(5),
  gaps: z
    .array(
      z.object({
        requirement: z.string(),
        importance: z.enum(['high', 'medium', 'low']),
        suggestion: z.string(),
      })
    )
    .max(5),
  rewrites: z
    .array(
      z.object({
        original: z.string(),
        improved: z.string(),
        reason: z.string(),
      })
    )
    .max(4),
})

export async function analyzeResume(
  jd: string,
  resume: string,
  userId: string | null
): Promise<AnalysisResult | AnalysisError> {
  // 输入校验
  if (!jd?.trim() || !resume?.trim()) {
    return {
      success: false,
      error: 'invalid_input',
      message: 'JD 和简历内容不能为空',
    }
  }

  // 次数校验（在 AI 调用前）
  const usage = await checkUsageLimit(userId)
  if (!usage.allowed) {
    return {
      success: false,
      error: 'rate_limit',
      message: '今日分析次数已用完，请明日再试或升级账户',
    }
  }

  // Mock 模式（不调用 Anthropic API）
  if (process.env.USE_MOCK === 'true') {
    await decrementUsage(userId)
    return MOCK_ANALYSIS
  }

  // 超时测试模式（QA 用）：提前 return，不发起真实 AI 调用
  if (process.env.SIMULATE_TIMEOUT === 'true') {
    await new Promise(resolve => setTimeout(resolve, 30000))
    return {
      success: false,
      error: 'timeout' as const,
      message: '分析耗时较长，请稍后重试，你的输入已暂存',
    }
  }

  // 真实 AI 调用（AbortController 实现 30s 超时）
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  try {
    const { object } = await generateObject({
      model: minimax('MiniMax-M2.5'),
      schema: AnalysisSchema,
      system: ANALYSIS_SYSTEM_PROMPT,
      prompt: `JD：\n${jd}\n\n简历：\n${resume}`,
      abortSignal: controller.signal,
    })

    clearTimeout(timeoutId)

    // 扣减次数（AI 成功后才扣，失败/超时不扣）
    await decrementUsage(userId)

    const sessionId = `sess_${Date.now()}_${userId ?? 'guest'}`

    return {
      success: true,
      matchScore: object.match_score,
      highlights: object.highlights.map(h => ({
        point: h.point,
        jdRequirement: h.jd_requirement,
      })),
      gaps: object.gaps,
      rewrites: object.rewrites,
      sessionId,
    }
  } catch (err) {
    clearTimeout(timeoutId)

    if ((err as Error).name === 'AbortError') {
      return {
        success: false,
        error: 'timeout',
        message: '分析耗时较长，请稍后重试，你的输入已暂存',
      }
    }

    return {
      success: false,
      error: 'api_error',
      message: '分析出现异常，请重试',
    }
  }
}
