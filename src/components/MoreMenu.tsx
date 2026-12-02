import { useEffect, useState } from 'react'
import { checkOfflineStatus, downloadOfflineBundle, type OfflineStatus } from '../lib/offlineCache'

type MenuIcon = 'search' | 'settings' | 'book' | 'history' | 'list' | 'library' | 'timeline' | 'help' | 'church' | 'music' | 'creed' | 'prayer'

function MenuIconGlyph({ icon }: { icon: MenuIcon }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (icon === 'search') return (
    <svg {...common}>
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M13 13l3.5 3.5" />
    </svg>
  )
  if (icon === 'settings') return (
    <svg {...common}>
      <circle cx="10" cy="10" r="3" />
      <path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.2 3.2l1.4 1.4M15.4 15.4l1.4 1.4M3.2 16.8l1.4-1.4M15.4 4.6l1.4-1.4" />
    </svg>
  )
  if (icon === 'book') return (
    <svg {...common}>
      <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H17" />
      <path d="M6.5 2H17v16H6.5A2.5 2.5 0 0 1 4 15.5v-11A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  )
  if (icon === 'library') return (
    <svg {...common}>
      <path d="M4 4.5h5.5v11H4zM10.5 4.5H16v11h-5.5z" />
      <path d="M6 7h1.5M12.5 7H14M6 10h1.5M12.5 10H14" />
    </svg>
  )
  if (icon === 'timeline') return (
    <svg {...common}>
      <line x1="5" y1="3" x2="5" y2="17" strokeWidth="1.2" />
      <circle cx="5" cy="5.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="5" cy="10" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="5" cy="14.5" r="1.8" fill="currentColor" stroke="none" />
      <path d="M8 5.5h8M8 10h9M8 14.5h6" />
    </svg>
  )
  if (icon === 'church') return (
    <svg {...common}>
      <path d="M10 2v4M8 4h4" />
      <path d="M5 8h10l1 9H4L5 8z" />
      <path d="M8 17v-4h4v4" />
    </svg>
  )
  if (icon === 'music') return (
    <svg {...common}>
      <path d="M8 15.5a2 2 0 1 1-2.2-2" />
      <path d="M15 13.5a2 2 0 1 1-2.2-2" />
      <path d="M10 15.5V5.5l7-1.5v10" />
    </svg>
  )
  if (icon === 'creed') return (
    <svg {...common}>
      <path d="M6 3.5h8v13H6z" />
      <path d="M8 7h4M8 10h4M8 13h2" />
    </svg>
  )
  if (icon === 'prayer') return (
    <svg {...common}>
      <path d="M10 3v10" />
      <path d="M7 6c0-1.5 1.3-3 3-3s3 1.5 3 3c0 2-3 3.5-3 5" />
      <circle cx="10" cy="16" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
  if (icon === 'history') return (
    <svg {...common}>
      <path d="M4 6.5A7 7 0 1 1 3.5 11" />
      <path d="M4 3v3.5h3.5" />
      <path d="M10 6v4l2.5 1.5" />
    </svg>
  )
  if (icon === 'help') return (
    <svg {...common}>
      <circle cx="10" cy="10" r="7" />
      <path d="M8.2 7.8A2 2 0 0 1 12 8.9c0 1.4-1.8 1.7-1.8 3" />
      <path d="M10.2 15h.01" />
    </svg>
  )
  return (
    <svg {...common}>
      <path d="M5 6h10M5 10h10M5 14h10" />
    </svg>
  )
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onHistory: () => void
  onStats: () => void
  onSearch?: () => void
  onSettings?: () => void
  onToggleImmersive?: () => void
  onCurriculum?: () => void
  onTimeline?: () => void
  onFeatureGuide?: () => void
  onChurchHistory?: () => void
  onChurchMusicHistory?: () => void
  onApostlesCreed?: () => void
  onLordsPrayer?: () => void
  showScriptureTools?: boolean
  showReadingSettings?: boolean
  activeView?: string
}

export default function MoreMenu({
  isOpen,
  onClose,
  onHistory,
  onStats,
  onSearch,
  onSettings,
  onToggleImmersive,
  onCurriculum,
  onTimeline,
  onFeatureGuide,
  onChurchHistory,
  onChurchMusicHistory,
  onApostlesCreed,
  onLordsPrayer,
  showScriptureTools = false,
  showReadingSettings = false,
  activeView,
}: Props) {
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const scriptureTools = [
    { label: '搜尋經文', icon: 'search' as MenuIcon, fn: onSearch },
    { label: '閱讀設定', icon: 'settings' as MenuIcon, fn: onSettings },
    { label: '沉浸閱讀', icon: 'book' as MenuIcon, fn: onToggleImmersive },
  ].filter(item => Boolean(item.fn))

  const learningTools = [
    { label: '線上教材', icon: 'library' as MenuIcon, fn: onCurriculum, views: ['curriculum', 'book-courses'] },
    { label: '聖經時間軸', icon: 'timeline' as MenuIcon, fn: onTimeline, views: ['timeline', 'timeline-detail'] },
    { label: '教會歷史', icon: 'church' as MenuIcon, fn: onChurchHistory, views: ['church-history', 'church-history-detail'] },
    { label: '教會音樂歷史', icon: 'music' as MenuIcon, fn: onChurchMusicHistory, views: ['church-music-history', 'church-music-history-detail'] },
    { label: '使徒信經', icon: 'creed' as MenuIcon, fn: onApostlesCreed, views: ['apostles-creed', 'apostles-creed-article'] },
    { label: '主禱文', icon: 'prayer' as MenuIcon, fn: onLordsPrayer, views: ['lords-prayer', 'lords-prayer-petition'] },
  ].filter(item => Boolean(item.fn))

  const guideTools = [
    { label: '功能說明', icon: 'help' as MenuIcon, fn: onFeatureGuide },
  ].filter(item => Boolean(item.fn))

  const reviewTools = [
    { label: '閱讀回顧', icon: 'history' as MenuIcon, fn: onStats },
    { label: '已讀記錄', icon: 'list' as MenuIcon, fn: onHistory },
  ]

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="更多功能"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 z-50 h-full flex flex-col w-64 bg-paper dark:bg-[#26231F] border-l border-stone-200 dark:border-[#312D28] shadow-editorial dark:shadow-editorial-dark transition-transform duration-200 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200/80 dark:border-[#312D28] shrink-0">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-400 dark:text-[#B3ABA0]">更多</span>
          <button
            onClick={onClose}
            aria-label="關閉選單"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.95]"
          >
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {showScriptureTools && scriptureTools.length > 0 && (
            <div className="sm:hidden pb-2.5 mb-2.5 border-b border-stone-200/70 dark:border-[#312D28]">
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">經文工具</p>
              {scriptureTools.map(({ label, icon, fn }) => (
                <button
                  key={label}
                  onClick={() => { fn?.(); onClose() }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm text-stone-500 dark:text-[#EAE4D8] hover:bg-stone-100 dark:hover:bg-[#1A1815] transition-colors active:scale-[0.98] text-left"
                >
                  <span className="w-5 shrink-0 text-stone-400 dark:text-[#8E867B]"><MenuIconGlyph icon={icon} /></span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
          {!showScriptureTools && showReadingSettings && onSettings && (
            <div className="sm:hidden pb-2.5 mb-2.5 border-b border-stone-200/70 dark:border-[#312D28]">
              <button
                onClick={() => { onSettings(); onClose() }}
                className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm text-stone-500 dark:text-[#EAE4D8] hover:bg-stone-100 dark:hover:bg-[#1A1815] transition-colors active:scale-[0.98] text-left"
              >
                <span className="w-5 shrink-0 text-stone-400 dark:text-[#8E867B]"><MenuIconGlyph icon="settings" /></span>
                <span>閱讀設定</span>
              </button>
            </div>
          )}

          {learningTools.length > 0 && (
            <div className="pb-2.5 mb-2.5 border-b border-stone-200/70 dark:border-[#312D28]">
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">延伸學習</p>
              {learningTools.map(({ label, icon, fn, views }) => {
                const isActive = Boolean(activeView && views.includes(activeView))
                return (
                  <button
                    key={label}
                    onClick={() => { fn?.(); onClose() }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm transition-colors active:scale-[0.98] text-left ${
                      isActive
                        ? 'bg-[#3D6147]/10 dark:bg-[#82B68F]/12 text-[#3D6147] dark:text-[#82B68F] font-medium'
                        : 'text-stone-500 dark:text-[#EAE4D8] hover:bg-stone-100 dark:hover:bg-[#1A1815]'
                    }`}
                  >
                    <span className={`w-5 shrink-0 ${isActive ? 'text-[#3D6147] dark:text-[#82B68F]' : 'text-stone-400 dark:text-[#8E867B]'}`}>
                      <MenuIconGlyph icon={icon} />
                    </span>
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="pb-2.5 mb-2.5 border-b border-stone-200/70 dark:border-[#312D28]">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">回顧</p>
            {reviewTools.map(({ label, icon, fn }) => (
              <button
                key={label}
                onClick={() => { fn(); onClose() }}
                className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm text-stone-500 dark:text-[#EAE4D8] hover:bg-stone-100 dark:hover:bg-[#1A1815] transition-colors active:scale-[0.98] text-left"
              >
                <span className="w-5 shrink-0 text-stone-400 dark:text-[#8E867B]"><MenuIconGlyph icon={icon} /></span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          {guideTools.length > 0 && (
            <div className="pb-2.5 mb-2.5 border-b border-stone-200/70 dark:border-[#312D28]">
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">說明</p>
              {guideTools.map(({ label, icon, fn }) => (
                <button
                  key={label}
                  onClick={() => { fn?.(); onClose() }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-sm text-stone-500 dark:text-[#EAE4D8] hover:bg-stone-100 dark:hover:bg-[#1A1815] transition-colors active:scale-[0.98] text-left"
                >
                  <span className="w-5 shrink-0 text-stone-400 dark:text-[#8E867B]"><MenuIconGlyph icon={icon} /></span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Quiet offline reading status & download */}
          <OfflineReadingSection isOpen={isOpen} />
        </nav>
      </aside>
    </>
  )
}

function OfflineReadingSection({ isOpen }: { isOpen: boolean }) {
  const [status, setStatus] = useState<OfflineStatus | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    checkOfflineStatus().then(setStatus)
  }, [isOpen])

  async function handleDownload() {
    if (downloading || !isOnline) return
    setDownloading(true)
    setProgress({ done: 0, total: status?.totalCount ?? 4 })
    const next = await downloadOfflineBundle((done, total) => setProgress({ done, total }))
    setStatus(next)
    setDownloading(false)
    setProgress(null)
  }

  if (status && !status.supported) return null

  return (
    <div className="px-3 pt-1 pb-2">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">離線閱讀</p>
        <span className={`inline-flex items-center gap-1.5 text-[11px] ${
          status?.ready
            ? 'text-[#3D6147] dark:text-[#82B68F]'
            : 'text-stone-400 dark:text-[#8E867B]'
        }`}>
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              status?.ready
                ? 'bg-[#3D6147] dark:bg-[#82B68F]'
                : 'bg-stone-300 dark:bg-[#8E867B]'
            }`}
          />
          {!isOnline
            ? '目前離線'
            : status?.ready
            ? '已就緒'
            : status
            ? `${status.cachedCount}/${status.totalCount}`
            : '檢查中…'}
        </span>
      </div>
      <p className="text-[11px] leading-5 text-stone-400 dark:text-[#8E867B] mb-2.5">
        {status?.ready
          ? '經文、雅煞珥書、每日靈修與書卷簡介已儲存在本機，無網路也能閱讀。'
          : '將經文、靈修與書卷簡介存到本機，斷網時也能照常閱讀。'}
      </p>
      <button
        onClick={handleDownload}
        disabled={downloading || !isOnline}
        className={`w-full h-9 rounded-lg border text-xs font-medium transition-colors active:scale-[0.98] ${
          !isOnline
            ? 'border-stone-200/70 dark:border-[#312D28] text-[#6E675E] dark:text-[#8E867B] cursor-not-allowed'
            : status?.ready
            ? 'border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#1A1815]'
            : 'border-[#3D6147]/50 dark:border-[#82B68F]/50 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/[0.06] dark:bg-[#82B68F]/[0.08] hover:bg-[#3D6147]/12 dark:hover:bg-[#82B68F]/15'
        }`}
      >
        {downloading
          ? `下載中（${progress?.done ?? 0}/${progress?.total ?? 4}）…`
          : !isOnline
          ? '恢復連線後可更新'
          : status?.ready
          ? '更新離線資料'
          : '下載全部離線資料'}
      </button>
    </div>
  )
}
