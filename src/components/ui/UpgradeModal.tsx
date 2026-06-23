'use client'

import { useEffect } from 'react'

type Props = {
  open: boolean
  onClose: () => void
}

export default function UpgradeModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backdropFilter: 'blur(4px)', backgroundColor: 'rgba(55,53,47,0.4)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="bg-white rounded-xl p-8 max-w-sm w-full mx-4"
        style={{ boxShadow: 'var(--shadow-lg)' }}
      >
        <h2 className="text-lg font-semibold text-[#37352f] mb-2">
          免费注册，每天 10 次分析
        </h2>
        <p className="text-sm text-[#787774] mb-6">
          你今日 3 次免费额度已用完。注册后每天获得 10 次分析机会，永久免费。
        </p>

        <a
          href="/register"
          className="block w-full py-2.5 text-center text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors mb-3"
        >
          立即免费注册 →
        </a>

        <button
          onClick={onClose}
          className="block w-full py-2 text-center text-sm text-[#787774] hover:text-[#37352f] transition-colors"
        >
          先不了，我知道了
        </button>
      </div>
    </div>
  )
}
