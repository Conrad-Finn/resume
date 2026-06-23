'use client'

type Props = {
  remaining: number
  plan: 'guest' | 'free' | 'pro'
}

export default function UsageCounter({ remaining, plan }: Props) {
  if (plan === 'pro') {
    return <span className="text-sm text-[#787774]">无限次（Pro）</span>
  }

  const label = plan === 'guest' ? '免费' : '已登录'

  if (remaining === 0) {
    return (
      <span className="text-sm font-medium text-red-600">
        今日次数已用完
      </span>
    )
  }

  if (remaining === 1) {
    return (
      <span className="text-sm text-orange-500">
        今日剩余 {remaining} 次（{label}）
      </span>
    )
  }

  return (
    <span className="text-sm text-[#787774]">
      今日剩余 {remaining} 次（{label}）
    </span>
  )
}
