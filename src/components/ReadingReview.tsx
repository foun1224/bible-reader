import { useEffect, useState } from 'react'
import type { CompletionRecord, BibleData, ReadingPlan } from '../types'

interface Props {
  isOpen: boolean
  onClose: () => void
  completions: CompletionRecord[]
  ckjv: BibleData | null
  readingPlan: ReadingPlan | null
  onSetPlan: (plan: ReadingPlan) => void
  onClearPlan: () => void
}

function today(): string {
  return new Date().toLocaleDateString('sv-SE')
}

// Build heatmap: 52 weeks × 7 days, oldest-week-first, each column = Sun..Sat
function buildHeatmap(completions: CompletionRecord[]): boolean[] {
  const readDays = new Set(
    completions.map(r => new Date(r.completedAt).toLocaleDateString('sv-SE'))
  )
  const totalDays = 364
  const cells: boolean[] = []
  const now = new Date()

  // Align to Saturday of the current week (so last column ends at current day's week)
  // We go back 363 days from today so that day index 0 is 363 days ago
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const dateStr = d.toLocaleDateString('sv-SE')
    cells.push(readDays.has(dateStr))
  }
  return cells
}

export default function ReadingReview({
  isOpen, onClose, completions, ckjv, readingPlan, onSetPlan, onClearPlan,
}: Props) {
  const [customInput, setCustomInput] = useState<number>(3)
  const [showCustom, setShowCustom] = useState(false)
  const [choosingPlan, setChoosingPlan] = useState(false)
  const [showFullHeatmap, setShowFullHeatmap] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  // --- Computed stats ---
  const ckjvCompletions = completions.filter(r => r.sourceId === 'ckjv')

  const completedBooksCount = ckjv?.books.filter(book => {
    const bookComps = ckjvCompletions.filter(r => r.bookId === (book.id as number))
    return bookComps.length >= book.chapters.length
  }).length ?? 0

  // Reading plan stats
  const todayStr = today()
  const todayCount = completions.filter(r =>
    new Date(r.completedAt).toLocaleDateString('sv-SE') === todayStr
  ).length

  const planChaptersPerDay = readingPlan
    ? readingPlan.planId === 'yearly'   ? Math.ceil(1189 / 365)
    : readingPlan.planId === 'nt90'     ? Math.ceil(260 / 90)
    : (readingPlan.customChaptersPerDay ?? 3)
    : 3

  const planName = readingPlan
    ? readingPlan.planId === 'yearly' ? '一年讀完聖經'
    : readingPlan.planId === 'nt90'   ? '新約 90 天'
    : '自訂節奏'
    : ''

  // Heatmap
  const heatmap = buildHeatmap(completions) // 364 cells, oldest first

  // Chunk into columns of 7 (weeks)
  const weeks: boolean[][] = []
  for (let w = 0; w < 52; w++) {
    weeks.push(heatmap.slice(w * 7, w * 7 + 7))
  }

  // Book completion status per book
  const getBookStatus = (bookId: number, totalChapters: number): 'none' | 'partial' | 'done' => {
    const bc = ckjvCompletions.filter(r => r.bookId === bookId)
    if (bc.length === 0) return 'none'
    if (bc.length >= totalChapters) return 'done'
    return 'partial'
  }

  const handleSetPlan = (planId: 'yearly' | 'nt90' | 'custom') => {
    if (planId === 'custom') {
      setShowCustom(true)
      return
    }
    onSetPlan({ planId, startDate: todayStr })
    setChoosingPlan(false)
    setShowCustom(false)
  }

  const handleConfirmCustom = () => {
    onSetPlan({ planId: 'custom', startDate: todayStr, customChaptersPerDay: customInput })
    setChoosingPlan(false)
    setShowCustom(false)
  }

  const otBooks = ckjv?.books.filter(b => b.testament === '舊約') ?? []
  const ntBooks = ckjv?.books.filter(b => b.testament === '新約') ?? []

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px] transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="閱讀回顧"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 z-50 h-full overflow-y-auto
          bg-paper dark:bg-[#26231F]
          border-l border-stone-200 dark:border-[#312D28]
          shadow-editorial dark:shadow-editorial-dark
          transition-transform duration-200 ease-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        style={{
          width: 'min(100vw, 420px)',
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200/80 dark:border-[#312D28] sticky top-0 bg-stone-50/95 dark:bg-[#26231F]/95 backdrop-blur-sm z-10">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">Reading Review</p>
            <h2 className="text-base font-semibold text-stone-500 dark:text-[#EAE4D8]">
              閱讀回顧
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="關閉閱讀回顧"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.95]"
          >
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="px-5 py-5 space-y-7">
          {/* 1. Two-column summary */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '已記錄章數', value: `${completions.length}`, unit: '章' },
              { label: '已讀完書卷', value: `${completedBooksCount}`, unit: '卷' },
            ].map(({ label, value, unit }) => (
              <div
                key={label}
                className="flex flex-col items-center rounded-xl border border-stone-200/70 dark:border-[#312D28] p-3.5 bg-stone-100/70 dark:bg-[#1A1815]"
              >
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-semibold text-stone-500 dark:text-[#EAE4D8] tabular-nums">{value}</span>
                  <span className="text-xs text-stone-400 dark:text-[#8E867B]">{unit}</span>
                </div>
                <span className="text-[11px] text-stone-400 dark:text-[#B3ABA0] mt-1">{label}</span>
              </div>
            ))}
          </div>

          {/* 2. Heatmap */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold text-stone-400 dark:text-[#B3ABA0] tracking-wide">
                {showFullHeatmap ? '過去 52 週閱讀足跡' : '最近 8 週閱讀足跡'}
              </h3>
              <button
                onClick={() => setShowFullHeatmap(v => !v)}
                className="text-xs text-stone-400 dark:text-[#8E867B] hover:text-[#3D6147] dark:hover:text-[#82B68F] transition-colors px-1.5 py-0.5 rounded"
              >
                {showFullHeatmap ? '收合' : '展開全年'}
              </button>
            </div>
            <div className="rounded-xl border border-stone-200/70 dark:border-[#312D28] bg-stone-100/50 dark:bg-[#1A1815] p-3 overflow-x-auto">
              <div className="flex gap-1">
                {(showFullHeatmap ? weeks : weeks.slice(-8)).map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1">
                    {week.map((active, di) => (
                      <div
                        key={di}
                        className={`w-2.5 h-2.5 rounded-[2px] ${
                          active
                            ? 'bg-[#3D6147] dark:bg-[#82B68F]'
                            : 'bg-stone-200/80 dark:bg-[#312D28]'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Book grid */}
          {ckjv && (
            <div>
              <h3 className="text-xs font-semibold text-stone-400 dark:text-[#B3ABA0] mb-2.5 tracking-wide">
                書卷足跡
              </h3>
              {[
                { label: '舊約', books: otBooks },
                { label: '新約', books: ntBooks },
              ].map(({ label, books }) => (
                <div key={label} className="mb-3.5 last:mb-0">
                  <div className="text-[11px] text-stone-400 dark:text-[#8E867B] mb-1.5">{label}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {books.map(book => {
                      const status = getBookStatus(book.id as number, book.chapters.length)
                      const displayName = book.name.length > 4 ? book.name.slice(0, 4) : book.name
                      return (
                        <div
                          key={book.id}
                          className={`w-11 h-8 rounded-md text-[10px] flex items-center justify-center text-center leading-tight transition-colors
                            ${status === 'done'
                              ? 'bg-[#3D6147] dark:bg-[#82B68F] text-white dark:text-[#161513] font-medium'
                              : status === 'partial'
                              ? 'border border-[#3D6147]/60 dark:border-[#82B68F]/60 text-stone-500 dark:text-[#D6CFC4] bg-[#3D6147]/10 dark:bg-[#82B68F]/10'
                              : 'bg-stone-100 dark:bg-[#1A1815] text-stone-400/80 dark:text-[#8E867B]'
                            }`}
                          title={book.name}
                        >
                          {displayName}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. Reading Plan */}
          <div>
            <h3 className="text-xs font-semibold text-stone-400 dark:text-[#B3ABA0] mb-2.5 tracking-wide">
              閱讀節奏
            </h3>

            {(!readingPlan || choosingPlan) ? (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'yearly' as const, label: '一年通讀', sub: '約 3 章/天' },
                    { id: 'nt90'   as const, label: '新約 90 天', sub: '約 3 章/天' },
                    { id: 'custom' as const, label: '自訂節奏', sub: '自由設定' },
                  ].map(({ id, label, sub }) => (
                    <button
                      key={id}
                      onClick={() => handleSetPlan(id)}
                      className="flex flex-col items-start px-3 py-2.5 rounded-xl border border-stone-200 dark:border-[#312D28] bg-stone-100/50 dark:bg-[#1A1815] hover:border-[#3D6147] dark:hover:border-[#82B68F] transition-colors active:scale-[0.97] text-left"
                    >
                      <span className="text-xs font-medium text-stone-500 dark:text-[#EAE4D8]">{label}</span>
                      <span className="text-[10px] text-stone-400 dark:text-[#8E867B] mt-0.5">{sub}</span>
                    </button>
                  ))}
                </div>
                {showCustom && (
                  <div className="flex items-center gap-2 pt-1">
                    <label className="text-xs text-stone-400 dark:text-[#B3ABA0]">每天</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={customInput}
                      onChange={e => setCustomInput(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 h-9 px-2.5 text-xs rounded-lg border border-stone-200 dark:border-[#312D28] bg-stone-50 dark:bg-[#161513] text-stone-500 dark:text-[#EAE4D8]"
                    />
                    <label className="text-xs text-stone-400 dark:text-[#B3ABA0]">章</label>
                    <button
                      onClick={handleConfirmCustom}
                      className="h-9 px-3.5 text-xs rounded-lg bg-[#3D6147] dark:bg-[#82B68F] text-white dark:text-[#161513] font-medium hover:opacity-90 transition-opacity active:scale-[0.97]"
                    >
                      套用
                    </button>
                  </div>
                )}
                {choosingPlan && readingPlan && (
                  <button
                    onClick={() => { setChoosingPlan(false); setShowCustom(false) }}
                    className="text-xs text-stone-400 dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0] transition-colors"
                  >
                    取消
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-stone-200/80 dark:border-[#312D28] bg-stone-100/50 dark:bg-[#1A1815] p-4 space-y-2.5">
                <div className="text-sm font-medium text-stone-500 dark:text-[#EAE4D8]">{planName}</div>
                <div className="flex justify-between text-xs text-stone-400 dark:text-[#B3ABA0]">
                  <span>每日參考：{planChaptersPerDay} 章</span>
                  <span>今日已讀：{todayCount} 章</span>
                </div>
                {/* Progress bar */}
                <div className="relative h-1.5 rounded-full bg-stone-200 dark:bg-[#312D28] overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-[#3D6147] dark:bg-[#82B68F] transition-all duration-300"
                    style={{ width: `${Math.min(100, (todayCount / planChaptersPerDay) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => { setChoosingPlan(true); setShowCustom(false) }}
                    className="text-xs text-stone-400 dark:text-[#8E867B] hover:text-[#3D6147] dark:hover:text-[#82B68F] transition-colors"
                  >
                    調整節奏
                  </button>
                  <button
                    onClick={onClearPlan}
                    className="text-xs text-[#6E675E] dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0] transition-colors"
                  >
                    暫停參考
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </aside>
    </>
  )
}
