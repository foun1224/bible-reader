interface Props {
  mainView: 'scripture' | 'devotional'
  onMainViewChange: (view: 'scripture' | 'devotional') => void
}

export default function BottomNav({ mainView, onMainViewChange }: Props) {
  return (
    <nav
      aria-label="主要模式"
      className="shrink-0 flex border-t border-stone-200/80 dark:border-[#2E3240] bg-stone-50/95 dark:bg-[#17191E]/95 backdrop-blur-sm"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {(['scripture', 'devotional'] as const).map(view => {
        const active = mainView === view
        return (
          <button
            key={view}
            onClick={() => onMainViewChange(view)}
            aria-current={active ? 'page' : undefined}
            className={`relative flex-1 flex items-center justify-center gap-2 min-h-[48px] py-2.5 text-sm font-medium transition-colors active:scale-[0.98]
              ${active
                ? 'text-[#4F7358] dark:text-[#7AAF87]'
                : 'text-stone-400 dark:text-[#817B75] hover:text-stone-500 dark:hover:text-[#B8B0A4]'
              }`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-10 rounded-full bg-[#4F7358] dark:bg-[#7AAF87]"
              />
            )}
            {view === 'scripture' ? (
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={active ? '1.8' : '1.5'} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3.5 4.5C5.5 4 7.8 4.4 10 5.6c2.2-1.2 4.5-1.6 6.5-1.1v10.8c-2-.5-4.3-.1-6.5 1.1-2.2-1.2-4.5-1.6-6.5-1.1V4.5z" />
                <path d="M10 5.6v10.8" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={active ? '1.8' : '1.5'} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 3.5v2M4.8 6l1.4 1.4M15.2 6l-1.4 1.4" />
                <path d="M5.5 13a4.5 4.5 0 0 1 9 0" />
                <path d="M3.5 15.5h13" />
              </svg>
            )}
            <span>{view === 'scripture' ? '經文' : '靈修'}</span>
          </button>
        )
      })}
    </nav>
  )
}
