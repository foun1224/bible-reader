import { findChurchHistoryPeriod, CHURCH_HISTORY_PERIODS } from '../lib/churchHistoryPeriods'

function Section({ id, eyebrow, title, children }: {
  id?: string
  eyebrow: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-stone-200/70 pt-8 mt-8 dark:border-[#312D28]">
      <p className="mb-1 text-xs font-semibold tracking-[0.08em] text-stone-500 dark:text-[#9A9287]">{eyebrow}</p>
      <h2 className="text-base font-semibold text-stone-700 dark:text-[#EAE4D8] mb-4">{title}</h2>
      {children}
    </section>
  )
}

export default function MainChurchHistoryPeriod({ periodId, onBack }: {
  periodId: string
  onBack: () => void
}) {
  const period = findChurchHistoryPeriod(periodId)
  if (!period) return null

  const parentPeriod = period.inheritedFrom
    ? CHURCH_HISTORY_PERIODS.find(p => p.periodId === period.inheritedFrom)
    : null

  return (
    <main className="flex-1 min-h-0 overflow-y-auto px-5 pb-24 pt-8 sm:px-8 sm:pb-12">
      <div className="mx-auto w-full max-w-3xl">
        {/* Header */}
        <div className="mb-7 flex items-center gap-3">
          <button
            onClick={onBack}
            className="h-11 w-11 shrink-0 rounded-full border border-stone-300 text-stone-500 transition-colors hover:bg-stone-100 active:bg-stone-200 dark:border-[#474139] dark:text-[#B3ABA0] dark:hover:bg-[#26231F] dark:active:bg-[#312D28]"
            aria-label="返回"
          >
            ←
          </button>
          <div>
            <p className="text-xs font-semibold tracking-[0.08em] text-stone-500 dark:text-[#9A9287]">{period.dateRange}</p>
            <h1 className="font-serif text-xl font-medium text-stone-700 dark:text-[#EAE4D8]">{period.title}</h1>
          </div>
        </div>

        <p className="text-base leading-8 text-stone-600 dark:text-[#B3ABA0]">{period.thesis}</p>

        <nav aria-label="本頁閱讀路徑" className="mt-6">
          <p className="mb-2 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">閱讀路徑</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[
              ['#context', '時代背景'],
              ['#ideas', '思想演進'],
              ['#assessment', '歷史辨識'],
              ['#sources', '人物史料'],
              ['#reflection', '今日反思'],
            ].map(([href, label], index) => (
              <a
                key={href}
                href={href}
                className={`flex min-h-11 items-center justify-center rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-center text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 active:bg-stone-200 dark:border-[#474139] dark:bg-[#26231F] dark:text-[#B3ABA0] dark:hover:bg-[#312D28] ${index === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
              >
                {label}
              </a>
            ))}
          </div>
        </nav>

        <div id="context" className="scroll-mt-6">
          {/* Geographic Context */}
          {period.geographicContext && (
            <section className="mt-6">
              <figure className="overflow-hidden rounded-xl border border-stone-200 dark:border-[#312D28]">
                <img
                  src={period.geographicContext.imageUrl}
                  alt={period.geographicContext.imageCaption}
                  className="aspect-[16/9] w-full object-cover"
                  loading="lazy"
                />
                <figcaption className="p-4 space-y-2">
                  <p className="text-xs font-semibold text-stone-500 dark:text-[#9A9287]">地理與背景</p>
                  <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.geographicContext.description}</p>
                  <p className="text-xs text-stone-500 dark:text-[#9A9287]">{period.geographicContext.imageCaption}</p>
                </figcaption>
              </figure>
            </section>
          )}

          {/* Martyr Story */}
          {period.martyrStory && (
            <section className="mt-6 overflow-hidden rounded-xl border border-red-900/15 bg-red-950/[0.025] dark:border-red-900/20 dark:bg-red-950/5">
              <div className="px-5 pt-5 pb-1">
                <p className="mb-1 text-xs font-semibold text-red-700/80 dark:text-red-300/80">殉道見證</p>
                <p className="text-sm font-semibold text-stone-700 dark:text-[#EAE4D8]">{period.martyrStory.person}</p>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-[#9A9287]">{period.martyrStory.year}</p>
              </div>
              <div className="px-5 pb-4 pt-3">
                <p className="text-sm leading-8 text-stone-500 dark:text-[#B3ABA0]">{period.martyrStory.story}</p>
              </div>
              {period.martyrStory.quote && period.martyrStory.quote !== '（殉道記錄中無留存語句）' && period.martyrStory.quote !== '（無留存語句——他的見證在他的平靜中）' && (
                <div className="mx-5 mb-4 border-l-2 border-red-700/30 pl-4">
                  <p className="text-sm italic leading-7 text-stone-400 dark:text-[#B3ABA0]">「{period.martyrStory.quote}」</p>
                </div>
              )}
              <div className="mx-0 border-t border-red-900/10 px-5 py-4 dark:border-red-900/15">
                <p className="mb-1 text-xs font-semibold text-red-700/70 dark:text-red-300/70">這個選擇為何被記住</p>
                <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.martyrStory.significance}</p>
              </div>
            </section>
          )}

          {/* Political Context */}
          {period.politicalContext && (
            <section className="mt-6 overflow-hidden rounded-xl border border-stone-300/40 bg-stone-100/60 dark:border-[#474139] dark:bg-[#1A1815]/60">
              <div className="px-5 pt-5 pb-3">
                <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">政權背景</p>
                <p className="text-sm leading-8 text-stone-500 dark:text-[#B3ABA0] whitespace-pre-line">{period.politicalContext}</p>
              </div>
            </section>
          )}
        </div>

        {/* Theological Question Chain */}
        <Section id="ideas" eyebrow="思想演進" title="這個時代的核心神學問題">
          {parentPeriod && (
            <div className="mb-3 flex items-start gap-2 text-xs text-stone-500 dark:text-[#9A9287]">
              <span className="mt-0.5 shrink-0">繼承自</span>
              <span className="font-medium">{parentPeriod.title}</span>
            </div>
          )}
          <div className="rounded-lg border border-stone-200 bg-paper dark:border-[#312D28] dark:bg-[#26231F] divide-y divide-stone-200/70 dark:divide-[#312D28]">
            <div className="p-4">
              <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">這個時代要回答的問題</p>
              <p className="text-sm leading-7 text-stone-600 dark:text-[#D6CFC4]">{period.theologicalQuestion}</p>
            </div>
            <div className="p-4">
              <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">這個時代的回應</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.thisEraAnswer}</p>
            </div>
            <div className="p-4">
              <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">留給下一個時代的張力</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.unresolvedTension}</p>
            </div>
          </div>
        </Section>

        {/* Learning Guide */}
        <Section eyebrow="學習導引" title="讀這個時代要知道的事">
          <div className="space-y-3">
            <div className="rounded-lg border border-stone-200 bg-paper p-4 dark:border-[#312D28] dark:bg-[#26231F]">
              <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">為什麼重要</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.insights.whyItMatters}</p>
            </div>
            <div className="rounded-lg border border-stone-200 bg-paper p-4 dark:border-[#312D28] dark:bg-[#26231F]">
              <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">常見誤解</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.insights.commonMisconception}</p>
            </div>
            <div className="rounded-lg border border-stone-200 bg-paper p-4 dark:border-[#312D28] dark:bg-[#26231F]">
              <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">世界史對照</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.worldHistoryParallel}</p>
            </div>
          </div>
        </Section>

        {/* Balanced Assessment */}
        <Section id="assessment" eyebrow="歷史辨識" title="一個時代的資產、陰影與今日功課">
          <p className="mb-4 text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">
            同一個時代往往同時孕育信仰成果與制度傷害。理解兩面，才能避免把歷史讀成英雄榜或黑歷史清單。
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#3D6147]/25 bg-[#3D6147]/5 p-4 dark:border-[#82B68F]/25 dark:bg-[#82B68F]/5">
              <p className="mb-1 text-xs font-semibold text-[#3D6147] dark:text-[#96C7A2]">留下的資產</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.eraAssessment.contribution}</p>
            </div>
            <div className="rounded-lg border border-[#8C5A2B]/25 bg-[#8C5A2B]/5 p-4 dark:border-[#D6A16B]/25 dark:bg-[#D6A16B]/5">
              <p className="mb-1 text-xs font-semibold text-[#8C5A2B] dark:text-[#D6A16B]">需要面對的陰影</p>
              <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{period.eraAssessment.shadow}</p>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-stone-200 bg-paper p-4 dark:border-[#312D28] dark:bg-[#26231F]">
            <p className="mb-1 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">留給今天的辨識問題</p>
            <p className="text-sm font-medium leading-7 text-stone-600 dark:text-[#D6CFC4]">{period.eraAssessment.discernment}</p>
          </div>
        </Section>

        {/* Key Figures */}
        {period.keyFigures.length > 0 && (
          <Section id="sources" eyebrow="人物" title="這個時代的關鍵人物">
            <div className="space-y-3">
              {period.keyFigures.map(fig => (
                <div key={fig.name} className="rounded-lg border border-stone-200 bg-paper dark:border-[#312D28] dark:bg-[#26231F] p-4">
                  <p className="text-sm font-semibold text-stone-700 dark:text-[#EAE4D8]">{fig.name}</p>
                  <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-[#9A9287]">{fig.role}</p>
                  {fig.quote && (
                    <blockquote className="mt-3 border-l-2 border-stone-200 dark:border-[#312D28] pl-3">
                      <p className="text-sm italic leading-7 text-stone-400 dark:text-[#B3ABA0]">「{fig.quote}」</p>
                    </blockquote>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Primary Sources */}
        {period.sourceReading.length > 0 && (
          <Section eyebrow="一手史料" title="代表文獻細讀">
            <div className="space-y-4">
              {period.sourceReading.map(src => (
                <div key={src.title} className="rounded-lg border border-stone-200 bg-paper dark:border-[#312D28] dark:bg-[#26231F] divide-y divide-stone-200/70 dark:divide-[#312D28]">
                  <div className="p-4">
                    <p className="text-sm font-semibold text-stone-700 dark:text-[#EAE4D8]">{src.title}</p>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-[#9A9287]">{src.author}</p>
                  </div>
                  <div className="p-4">
                    <p className="mb-2 text-xs font-semibold text-stone-500 dark:text-[#9A9287]">摘錄</p>
                    <blockquote className="border-l-2 border-[#3D6147]/30 pl-3 dark:border-[#82B68F]/30">
                      <p className="text-sm leading-8 italic text-stone-500 dark:text-[#B3ABA0]">{src.excerpt}</p>
                    </blockquote>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Today Reflection */}
        {period.todayReflection.length > 0 && (
          <Section id="reflection" eyebrow="今日連結" title="從那個時代到你的生活">
            <div className="space-y-3">
              {period.todayReflection.map((r, i) => (
                <div key={i} className="rounded-lg border border-[#3D6147]/20 bg-[#3D6147]/5 p-4 dark:border-[#82B68F]/20 dark:bg-[#82B68F]/5">
                  <p className="text-sm font-medium leading-7 text-stone-700 dark:text-[#EAE4D8]">{r.question}</p>
                  <p className="mt-2 text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">{r.prompt}</p>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </main>
  )
}
