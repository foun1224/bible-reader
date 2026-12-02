import { CURRICULUM_CATEGORIES } from '../lib/bookCourses'

export default function MainCurriculum({ onBack, onTimeline }: { onBack: () => void; onTimeline: () => void }) {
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
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">線上教材</p>
            <h1 className="font-serif text-xl font-medium text-stone-700 dark:text-[#EAE4D8]">聖經教材導引</h1>
          </div>
        </div>

        <p className="mb-8 text-sm leading-8 text-stone-500 dark:text-[#B3ABA0]">
          這裡收錄不限定單一書卷的課程：讀經方法、聖經導讀、神學主題與信仰生活。單卷教材仍放在各書卷展開後的「教材」入口。
        </p>

        <section className="mb-8 border-t border-stone-200/70 pt-5 dark:border-[#312D28]">
          <div className="mb-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">Visual Guide</p>
            <h2 className="mt-1 text-base font-semibold text-stone-700 dark:text-[#EAE4D8]">聖經視覺導覽</h2>
            <p className="mt-1 text-sm leading-7 text-stone-400 dark:text-[#B3ABA0]">用時間軸先看見聖經歷史大脈絡，再回到書卷閱讀。</p>
          </div>
          <button
            onClick={onTimeline}
            className="group flex w-full items-center justify-between rounded-xl border border-stone-200 px-5 py-4 text-left transition-colors hover:border-[#3D6147]/50 hover:bg-[#3D6147]/5 dark:border-[#312D28] dark:hover:border-[#82B68F]/40 dark:hover:bg-[#82B68F]/5"
          >
            <div>
              <p className="text-sm font-medium text-stone-600 transition-colors group-hover:text-[#3D6147] dark:text-[#D6CFC4] dark:group-hover:text-[#82B68F]">聖經時間軸</p>
              <p className="mt-0.5 text-[11px] text-[#6E675E] dark:text-[#8E867B]">十個歷史時期，串起創世、王國、被擄、耶穌與初期教會</p>
            </div>
            <span className="ml-3 shrink-0 text-sm text-[#6E675E] transition-colors group-hover:text-[#3D6147] dark:text-[#8E867B] dark:group-hover:text-[#82B68F]">→</span>
          </button>
        </section>

        <div className="space-y-8">
          {CURRICULUM_CATEGORIES.map(category => (
            <section key={category.id} className="border-t border-stone-200/70 pt-5 dark:border-[#312D28]">
              <div className="mb-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">{category.eyebrow}</p>
                <h2 className="mt-1 text-base font-semibold text-stone-700 dark:text-[#EAE4D8]">{category.title}</h2>
                <p className="mt-1 text-sm leading-7 text-stone-400 dark:text-[#B3ABA0]">{category.description}</p>
              </div>

              <div className="flex flex-col gap-2">
                {category.items.map(item => (
                  <a
                    key={item.url}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-stone-200 px-5 py-4 transition-colors hover:border-[#3D6147]/50 hover:bg-[#3D6147]/5 dark:border-[#312D28] dark:hover:border-[#82B68F]/40 dark:hover:bg-[#82B68F]/5"
                  >
                    <div>
                      <p className="text-sm font-medium text-stone-600 transition-colors group-hover:text-[#3D6147] dark:text-[#D6CFC4] dark:group-hover:text-[#82B68F]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6E675E] dark:text-[#8E867B]">{item.description}</p>
                    </div>
                    <span className="ml-3 shrink-0 text-sm text-[#6E675E] transition-colors group-hover:text-[#3D6147] dark:text-[#8E867B] dark:group-hover:text-[#82B68F]">↗</span>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-8 text-[11px] text-[#6E675E] dark:text-[#8E867B]">
          課程來源：<a href="https://fungclass.fhl.net/smartphone.html" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-stone-400 dark:hover:text-[#B3ABA0]">多媒體聖經學苑</a>
        </p>
      </div>
    </main>
  )
}
