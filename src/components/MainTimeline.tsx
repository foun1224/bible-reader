import { useState } from 'react'
import { TIMELINE_PERIODS } from '../lib/timelinePeriods'
import type { BibleData, Book } from '../types'

export default function MainTimeline({ ckjv, onBack, onOpenBook, onOpenPeriod }: {
  ckjv: BibleData | null
  onBack: () => void
  onOpenBook: (book: Book) => void
  onOpenPeriod: (periodId: string) => void
}) {
  const [openWorld, setOpenWorld] = useState<Record<string, boolean>>({})
  const findBook = (name: string) => ckjv?.books.find(b => b.name === name)

  const toggleWorld = (id: string) => {
    setOpenWorld(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto px-5 pb-24 pt-8 sm:px-8 sm:pb-12">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-7 flex items-center gap-3">
          <button
            onClick={onBack}
            className="h-9 w-9 rounded-full border border-stone-200 text-stone-400 transition-colors hover:bg-stone-100 dark:border-[#312D28] dark:text-[#B3ABA0] dark:hover:bg-[#26231F]"
            aria-label="返回"
          >
            ←
          </button>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre dark:text-ochre-dark">聖經視覺導覽</p>
            <h1 className="font-serif text-xl font-medium text-stone-700 dark:text-[#EAE4D8]">聖經時間軸</h1>
          </div>
        </div>

        <p className="mb-8 font-serif text-[15px] leading-8 text-stone-400 dark:text-[#B3ABA0]">
          以十個歷史時期整理聖經敘事，幫助你先看見大脈絡，再回到對應書卷閱讀。
        </p>

        <div className="relative space-y-5 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-stone-200 dark:before:bg-[#312D28]">
          {TIMELINE_PERIODS.map(period => (
            <section key={period.id} className="relative pl-8">
              <span
                className="absolute left-0 top-3 h-6 w-6 rounded-full border-4 border-stone-50 dark:border-[#161513]"
                style={{ backgroundColor: period.accent }}
                aria-hidden="true"
              />
              <div className="rounded-2xl border border-stone-200 bg-paper p-5 sm:p-6 dark:border-[#312D28] dark:bg-[#26231F]">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-serif text-lg font-medium text-stone-700 dark:text-[#EAE4D8]">{period.name}</h2>
                  <span className="text-[11px] font-medium tabular-nums text-[#6E675E] dark:text-[#8E867B]">{period.dateRange}</span>
                </div>

                <p className="font-serif text-[15px] leading-8 text-stone-400 dark:text-[#B3ABA0]">{period.summary}</p>

                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">關鍵事件</p>
                  <ul className="space-y-1.5">
                    {period.keyEvents.map(event => (
                      <li key={event} className="flex gap-2 text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">
                        <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: period.accent }} />
                        <span>{event}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {period.books.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">相關書卷</p>
                    <div className="flex flex-wrap gap-1.5">
                      {period.books.map(bookName => {
                        const book = findBook(bookName)
                        return book ? (
                          <button
                            key={bookName}
                            onClick={() => onOpenBook(book)}
                            className="rounded-full bg-[#3D6147]/10 px-3 py-1.5 text-xs font-medium text-[#3D6147] transition-colors hover:bg-[#3D6147]/15 dark:bg-[#82B68F]/15 dark:text-[#82B68F] dark:hover:bg-[#82B68F]/20"
                          >
                            {bookName}
                          </button>
                        ) : (
                          <span key={bookName} className="rounded-full border border-stone-200 px-3 py-1.5 text-xs text-[#6E675E] dark:border-[#312D28] dark:text-[#8E867B]">
                            {bookName}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-5">
                  <button
                    onClick={() => onOpenPeriod(period.id)}
                    className="w-full rounded-xl border border-[#3D6147]/20 bg-[#3D6147]/10 px-4 py-3 text-left text-sm font-medium text-[#3D6147] transition-colors hover:border-[#3D6147]/35 hover:bg-[#3D6147]/10 dark:border-[#82B68F]/20 dark:bg-[#82B68F]/10 dark:text-[#82B68F] dark:hover:border-[#82B68F]/35 dark:hover:bg-[#82B68F]/15"
                  >
                    深入理解這個時代 →
                  </button>
                </div>

                {period.worldContext && (
                  <div className="mt-5 border-t border-stone-200/70 pt-4 dark:border-[#312D28]">
                    <button
                      onClick={() => toggleWorld(period.id)}
                      className="flex w-full items-center justify-between gap-3 text-left transition-colors hover:text-stone-500 dark:hover:text-[#B3ABA0]"
                      aria-expanded={Boolean(openWorld[period.id])}
                    >
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">世界背景</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {period.worldContext.regions.map(region => (
                            <span key={region} className="rounded-full border border-stone-200 bg-stone-100/70 px-2.5 py-1 text-[11px] text-stone-400 dark:border-[#312D28] dark:bg-[#161513] dark:text-[#8E867B]">
                              {region}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="shrink-0 text-sm text-[#6E675E] dark:text-[#8E867B]">{openWorld[period.id] ? '收合' : '展開'}</span>
                    </button>

                    {openWorld[period.id] && (
                      <div className="mt-4 rounded-lg border border-stone-200/70 bg-stone-100/50 p-4 dark:border-[#312D28] dark:bg-[#161513]/60">
                        <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.worldContext.summary}</p>
                        <div className="mt-4 space-y-3">
                          {period.worldContext.events.map(event => (
                            <div key={`${event.date}-${event.title}`} className="border-l border-stone-300/70 pl-3 dark:border-[#4A4840]">
                              <p className="text-[11px] font-medium text-[#6E675E] dark:text-[#8E867B]">{event.date}</p>
                              <p className="mt-0.5 text-sm font-medium text-stone-600 dark:text-[#D6CFC4]">{event.title}</p>
                              <p className="mt-1 text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{event.note}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
