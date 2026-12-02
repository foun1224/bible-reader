import { useEffect } from 'react'
import type { Chapter } from '../types'

interface Props {
  isOpen: boolean
  onClose: () => void
  title: string
  chapters: Chapter[]
  activeChapterNum: number | null
  completedNums: Set<number>
  onSelect: (ch: Chapter) => void
}

export default function ChapterGrid({ isOpen, onClose, title, chapters, activeChapterNum, completedNums, onSelect }: Props) {
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/35 backdrop-blur-[1px] sm:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} 章節選擇`}
    >
      <div
        className="flex flex-col bg-paper dark:bg-[#26231F] rounded-t-[20px] border-t border-stone-200 dark:border-[#312D28] shadow-editorial dark:shadow-editorial-dark animate-sheetUp"
        style={{ maxHeight: '65vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="h-1 w-9 rounded-full bg-stone-200 dark:bg-[#474139]" />
        </div>

        {/* Title */}
        <div className="flex items-center justify-between px-5 pt-1 pb-3 shrink-0">
          <div>
            <p className="text-sm font-semibold text-stone-500 dark:text-[#EAE4D8]">{title}</p>
            <p className="text-[11px] text-[#6E675E] dark:text-[#8E867B]">共 {chapters.length} 章</p>
          </div>
          <button
            onClick={onClose}
            aria-label="關閉章節列表"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.95]"
          >
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Chapter grid */}
        <div
          className="overflow-y-auto px-5 pt-1"
          style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
        >
          <div className="grid grid-cols-6 gap-2">
            {chapters.map(ch => {
              const active = ch.number === activeChapterNum
              const done = completedNums.has(ch.number)
              return (
                <button
                  key={ch.number}
                  onClick={() => { onSelect(ch); onClose() }}
                  aria-current={active ? 'true' : undefined}
                  className={`relative h-10 rounded-lg text-sm font-medium transition-all active:scale-[0.95]
                    ${active
                      ? 'bg-sage dark:bg-sage-dark text-white dark:text-[#161513] shadow-sm'
                      : done
                      ? 'bg-stone-100/90 dark:bg-[#1A1815] text-stone-400 dark:text-[#B3ABA0] ring-1 ring-sage/35 dark:ring-sage-dark/35'
                      : 'bg-stone-100 dark:bg-[#312D28] text-stone-500 dark:text-[#D6CFC4] hover:bg-stone-200 dark:hover:bg-[#3B3630]'
                    }`}
                >
                  {ch.number}
                  {done && !active && (
                    <span className="absolute bottom-1 right-1.5 h-1 w-1 rounded-full bg-sage dark:bg-sage-dark" aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
