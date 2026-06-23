'use client'

import { useState, useEffect, useRef } from 'react'
import type { AnalysisResult, AnalysisError } from '@/shared/types'
import { analyzeResume } from '@/app/actions/analyze'
import UpgradeModal from '@/components/ui/UpgradeModal'
import UsageCounter from '@/components/ui/UsageCounter'

type AnalysisState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: AnalysisResult }
  | { status: 'error'; error: AnalysisError }

function matchScoreStyle(score: number) {
  if (score > 70) return { bar: 'bg-green-500', text: 'text-green-600', badge: 'bg-green-50 text-green-600' }
  if (score >= 40) return { bar: 'bg-yellow-400', text: 'text-yellow-600', badge: 'bg-yellow-50 text-yellow-600' }
  return { bar: 'bg-red-500', text: 'text-red-600', badge: 'bg-red-50 text-red-600' }
}

function importanceBadge(importance: 'high' | 'medium' | 'low') {
  if (importance === 'high') return 'text-red-600 bg-[#ffe2dd]'
  if (importance === 'medium') return 'text-yellow-600 bg-[#fadf9f]'
  return 'text-gray-500 bg-[#e3e2e0]'
}

function importanceLabel(importance: 'high' | 'medium' | 'low') {
  if (importance === 'high') return '高'
  if (importance === 'medium') return '中'
  return '低'
}

function HighlightsCard({ highlights }: { highlights: AnalysisResult['highlights'] }) {
  return (
    <div className="bg-white border border-[rgba(55,53,47,0.09)] rounded-lg p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-[#37352f]">匹配亮点</h3>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#dff3df] text-[#0f7b0f]">
          {highlights.length} 条
        </span>
      </div>
      <ul className="flex-1 space-y-3">
        {highlights.map((h, i) => (
          <li key={i} className="text-sm">
            <p className="text-[#37352f] leading-relaxed">{h.point}</p>
            <p className="text-xs text-[#787774] mt-1">对应 JD：{h.jdRequirement}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[#a8a59f] mt-4 pt-3 border-t border-[rgba(55,53,47,0.09)]">
        仅供参考，最终判断以招聘方为准
      </p>
    </div>
  )
}

function GapsCard({ gaps }: { gaps: AnalysisResult['gaps'] }) {
  return (
    <div className="bg-white border border-[rgba(55,53,47,0.09)] rounded-lg p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-[#37352f]">缺口提示</h3>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#fef3e2] text-[#b35c00]">
          {gaps.length} 条
        </span>
      </div>
      <ul className="flex-1 space-y-4">
        {gaps.map((g, i) => (
          <li key={i} className="text-sm">
            <div className="flex items-start gap-2 mb-1">
              <span className={`flex-shrink-0 text-xs font-medium px-1.5 py-0.5 rounded ${importanceBadge(g.importance)}`}>
                {importanceLabel(g.importance)}
              </span>
              <p className="text-[#37352f] leading-relaxed">{g.requirement}</p>
            </div>
            <p className="text-xs text-[#787774] pl-8">{g.suggestion}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[#a8a59f] mt-4 pt-3 border-t border-[rgba(55,53,47,0.09)]">
        仅供参考，最终判断以招聘方为准
      </p>
    </div>
  )
}

function RewritesCard({ rewrites }: { rewrites: AnalysisResult['rewrites'] }) {
  return (
    <div className="bg-white border border-[rgba(55,53,47,0.09)] rounded-lg p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-[#37352f]">改写建议</h3>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#e8f0fd] text-[#2383e2]">
          {rewrites.length} 条
        </span>
      </div>
      <ul className="flex-1 space-y-5">
        {rewrites.map((r, i) => (
          <li key={i} className="text-sm border-b border-[rgba(55,53,47,0.06)] last:border-0 pb-4 last:pb-0">
            <p className="text-[#a8a59f] leading-relaxed mb-2">{r.original}</p>
            <div className="w-8 h-px bg-[rgba(55,53,47,0.16)] mb-2" />
            <p className="text-[#37352f] leading-relaxed mb-2">{r.improved}</p>
            <p className="text-xs italic text-[#787774]">{r.reason}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[#a8a59f] mt-4 pt-3 border-t border-[rgba(55,53,47,0.09)]">
        仅供参考，最终判断以招聘方为准
      </p>
    </div>
  )
}

function ResultsSection({ result }: { result: AnalysisResult }) {
  const style = matchScoreStyle(result.matchScore)

  return (
    <div className="mt-8 space-y-6">
      {/* Match Score */}
      <div className="bg-white border border-[rgba(55,53,47,0.09)] rounded-lg p-5">
        <div className="flex items-center gap-4 mb-3">
          <span className="text-sm font-medium text-[#787774]">匹配度</span>
          <span className={`text-2xl font-semibold ${style.text}`}>
            {result.matchScore}
          </span>
          <span className="text-sm text-[#a8a59f]">/ 100</span>
        </div>
        <div className="w-full h-2 bg-[#eeece9] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${style.bar}`}
            style={{ width: `${result.matchScore}%` }}
          />
        </div>
      </div>

      {/* Highlights + Gaps side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <HighlightsCard highlights={result.highlights} />
        <GapsCard gaps={result.gaps} />
      </div>

      {/* Rewrites full width */}
      <RewritesCard rewrites={result.rewrites} />
    </div>
  )
}

export default function ToolPage() {
  const [jd, setJd] = useState('')
  const [resume, setResume] = useState('')
  const [state, setState] = useState<AnalysisState>({ status: 'idle' })
  const [usage, setUsage] = useState({ remaining: 3, plan: 'guest' as const })
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [showProgressHint, setShowProgressHint] = useState(false)

  const resultsRef = useRef<HTMLDivElement>(null)
  const progressTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const jdTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Restore inputs from localStorage on mount
  useEffect(() => {
    const savedJd = localStorage.getItem('resume-optimizer-jd')
    const savedResume = localStorage.getItem('resume-optimizer-resume')
    if (savedJd) setJd(savedJd)
    if (savedResume) setResume(savedResume)
  }, [])

  const handleJdChange = (value: string) => {
    setJd(value)
    clearTimeout(jdTimerRef.current)
    jdTimerRef.current = setTimeout(() => {
      if (value) localStorage.setItem('resume-optimizer-jd', value)
      else localStorage.removeItem('resume-optimizer-jd')
    }, 500)
  }

  const handleResumeChange = (value: string) => {
    setResume(value)
    clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(() => {
      if (value) localStorage.setItem('resume-optimizer-resume', value)
      else localStorage.removeItem('resume-optimizer-resume')
    }, 500)
  }

  const canAnalyze = jd.trim().length > 0 && resume.trim().length > 0
  const isLoading = state.status === 'loading'

  const handleAnalyze = async () => {
    if (usage.remaining === 0) {
      setShowUpgrade(true)
      return
    }

    setState({ status: 'loading' })
    setShowProgressHint(false)

    // Show "通常需要15-30秒" hint after 5s
    progressTimerRef.current = setTimeout(() => setShowProgressHint(true), 5000)

    // Phase 2: Call real Server Action (Terminal C handles USE_MOCK env var internally)
    const result = await analyzeResume(jd, resume, null)

    clearTimeout(progressTimerRef.current)
    setShowProgressHint(false)

    if (!result.success) {
      setState({ status: 'error', error: result })
      return
    }

    setState({ status: 'success', result })
    setUsage(prev => ({ ...prev, remaining: Math.max(0, prev.remaining - 1) }))

    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleRetry = async () => {
    setState({ status: 'idle' })
    await handleAnalyze()
  }

  const shortContent = (jd.trim().length > 0 && jd.trim().length < 50) ||
                       (resume.trim().length > 0 && resume.trim().length < 50)

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
      {/* Header */}
      <header className="bg-white border-b border-[rgba(55,53,47,0.09)] sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-12 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#37352f]">AI 简历优化工具</span>
          <div className="flex items-center gap-4">
            <UsageCounter remaining={usage.remaining} plan={usage.plan} />
            <a
              href="/login"
              className="text-sm text-[#2383e2] hover:underline"
            >
              登录
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Input Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#787774] uppercase tracking-wide">
              职位描述（JD）
            </label>
            <textarea
              className="w-full min-h-[300px] p-3 text-sm text-[#37352f] bg-white border border-[rgba(55,53,47,0.09)] rounded focus:outline-none focus:border-[#2383e2] focus:ring-2 focus:ring-[#e8f0fd] placeholder:text-[#a8a59f] resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              placeholder="粘入职位描述（Job Description）..."
              value={jd}
              onChange={e => handleJdChange(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#787774] uppercase tracking-wide">
              你的简历
            </label>
            <textarea
              className="w-full min-h-[300px] p-3 text-sm text-[#37352f] bg-white border border-[rgba(55,53,47,0.09)] rounded focus:outline-none focus:border-[#2383e2] focus:ring-2 focus:ring-[#e8f0fd] placeholder:text-[#a8a59f] resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              placeholder="粘入你的简历内容..."
              value={resume}
              onChange={e => handleResumeChange(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Short content warning (non-blocking) */}
        {shortContent && (
          <p className="text-xs text-[#b35c00] mb-3 text-center">
            JD 和简历内容过短，建议粘入完整内容以获得更准确的分析
          </p>
        )}

        {/* Analyze Button */}
        <div className="flex flex-col items-center gap-2 mb-2">
          {state.status === 'error' ? (
            <>
              <p className="text-sm text-red-600 text-center">{state.error.message}</p>
              <button
                onClick={handleRetry}
                className="w-full max-w-xs py-2.5 px-6 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
              >
                重试分析
              </button>
            </>
          ) : (
            <button
              onClick={handleAnalyze}
              disabled={!canAnalyze || isLoading}
              className="w-full max-w-xs py-2.5 px-6 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  分析中...
                </>
              ) : '开始分析 →'}
            </button>
          )}

          {isLoading && showProgressHint && (
            <p className="text-sm text-[#787774]">正在分析中，通常需要 15-30 秒...</p>
          )}
        </div>

        {/* Results */}
        {state.status === 'success' && (
          <div ref={resultsRef}>
            <ResultsSection result={state.result} />
          </div>
        )}
      </main>

      <footer className="border-t border-[rgba(55,53,47,0.09)] mt-8">
        <div className="max-w-5xl mx-auto px-6 py-4 text-center">
          <p className="text-xs text-[#a8a59f]">
            您的 JD 和简历内容仅用于本次分析，不用于模型训练。
          </p>
        </div>
      </footer>

      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </div>
  )
}
