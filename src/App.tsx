import { useState, useEffect, useCallback } from 'react'
import type { BibleData, JasherData, Book, Chapter, BookMark, CompletionRecord, StreakData, ReadingPlan, Highlight, LegacyHighlightColor, HighlightColor } from './types'
import Sidebar from './components/Sidebar'
import Reader from './components/Reader'
import MainDevotional from './components/MainDevotional'
import MainBookBackground from './components/MainBookBackground'
import MainBookCourses from './components/MainBookCourses'
import MainCurriculum from './components/MainCurriculum'
import MainTimeline from './components/MainTimeline'
import MainTimelineDeepDive from './components/MainTimelineDeepDive'
import MainChurchHistory from './components/MainChurchHistory'
import MainChurchHistoryPeriod from './components/MainChurchHistoryPeriod'
import MainChurchMusicHistory from './components/MainChurchMusicHistory'
import MainChurchMusicHistoryPeriod from './components/MainChurchMusicHistoryPeriod'
import MainApostlesCreed from './components/MainApostlesCreed'
import MainApostlesCreedArticle from './components/MainApostlesCreedArticle'
import MainLordsPrayer from './components/MainLordsPrayer'
import MainLordsPrayerPetition from './components/MainLordsPrayerPetition'
import ReadingReview from './components/ReadingReview'
import SearchModal from './components/SearchModal'
import MoreMenu from './components/MoreMenu'
import ChapterGrid from './components/ChapterGrid'
import BottomNav from './components/BottomNav'
import FeatureGuide from './components/FeatureGuide'

const FONT_SIZES = ['text-lg', 'text-xl', 'text-2xl'] as const
const BOOKMARK_KEY = 'bible-reader-bookmark'
const COMPLETIONS_KEY = 'bible-reader-completions'
const STREAK_KEY = 'bible-reader-streak'
const PLAN_KEY = 'bible-reader-plan'
const HIGHLIGHTS_KEY = 'bible-reader-highlights'
const DEFAULT_VIEW_KEY = 'bible-reader-default-view'
const FEATURE_GUIDE_KEY = 'bible-reader-feature-guide-seen'
const THEME_KEY = 'bible-reader-theme'
const FONT_SIZE_KEY = 'bible-reader-font-size'
const VERSE_NUM_KEY = 'bible-reader-verse-num'
const LINE_SPACING_KEY = 'bible-reader-line-spacing'

function loadCompletions(): CompletionRecord[] {
  try {
    return JSON.parse(localStorage.getItem(COMPLETIONS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveCompletions(records: CompletionRecord[]) {
  localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(records))
}

function loadStreak(): StreakData {
  try {
    return JSON.parse(localStorage.getItem(STREAK_KEY) || 'null') ?? {
      lastReadDate: '',
      currentStreak: 0,
      longestStreak: 0,
    }
  } catch {
    return { lastReadDate: '', currentStreak: 0, longestStreak: 0 }
  }
}

function saveStreak(data: StreakData) {
  localStorage.setItem(STREAK_KEY, JSON.stringify(data))
}

/** Returns 'YYYY-MM-DD' in local time (sv-SE locale mimics ISO date format) */
function today(): string {
  return new Date().toLocaleDateString('sv-SE')
}

function updateStreak(prev: StreakData): StreakData {
  const todayStr = today()
  if (prev.lastReadDate === todayStr) return prev

  const offset = (days: number) => {
    const d = new Date()
    d.setDate(d.getDate() - days)
    return d.toLocaleDateString('sv-SE')
  }
  const yesterdayStr = offset(1)
  const twoDaysAgoStr = offset(2)

  let newStreak: number
  let gracePeriodUsed = prev.gracePeriodUsed ?? false

  if (prev.lastReadDate === yesterdayStr) {
    newStreak = prev.currentStreak + 1
  } else if (prev.lastReadDate === twoDaysAgoStr && !gracePeriodUsed) {
    // Streak Freeze：跳過一天，寬限一次延續連讀
    newStreak = prev.currentStreak + 1
    gracePeriodUsed = true
  } else {
    newStreak = 1
    gracePeriodUsed = false
  }

  const updated: StreakData = {
    lastReadDate: todayStr,
    currentStreak: newStreak,
    longestStreak: Math.max(prev.longestStreak, newStreak),
    gracePeriodUsed,
  }
  saveStreak(updated)
  return updated
}

function App() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved === 'dark') return true
      if (saved === 'light') return false
    } catch { /* ignore */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  const [fontSize, setFontSize] = useState(() => {
    try {
      const n = Number(localStorage.getItem(FONT_SIZE_KEY))
      return n === 0 || n === 1 || n === 2 ? n : 0
    } catch { return 0 }
  })
  const [ckjv, setCkjv] = useState<BibleData | null>(null)
  const [jasher, setJasher] = useState<JasherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  const [source, setSource] = useState<'ckjv' | 'jasher'>('ckjv')
  const [activeBook, setActiveBook] = useState<Book | null>(null)
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null)
  const [targetVerse, setTargetVerse] = useState<number | null>(null)
  const [defaultView, setDefaultView] = useState<'scripture' | 'devotional'>(() => {
    const saved = localStorage.getItem(DEFAULT_VIEW_KEY)
    return saved === 'devotional' ? 'devotional' : 'scripture'
  })
  const [mainView, setMainView] = useState<'scripture' | 'devotional' | 'book-background' | 'book-courses' | 'curriculum' | 'timeline' | 'timeline-detail' | 'church-history' | 'church-history-detail' | 'church-music-history' | 'church-music-history-detail' | 'apostles-creed' | 'apostles-creed-article' | 'lords-prayer' | 'lords-prayer-petition'>(() => {
    const saved = localStorage.getItem(DEFAULT_VIEW_KEY)
    return saved === 'devotional' ? 'devotional' : 'scripture'
  })
  const [bgBookName, setBgBookName] = useState<string | null>(null)
  const [coursesBookName, setCoursesBookName] = useState<string | null>(null)
  const [timelinePeriodId, setTimelinePeriodId] = useState<string | null>(null)
  const [churchHistoryPeriodId, setChurchHistoryPeriodId] = useState<string | null>(null)
  const [churchMusicHistoryPeriodId, setChurchMusicHistoryPeriodId] = useState<string | null>(null)
  const [apostlesCreedArticleId, setApostlesCreedArticleId] = useState<string | null>(null)
  const [lordsPrayerPetitionId, setLordsPrayerPetitionId] = useState<string | null>(null)

  const [completions, setCompletions] = useState<CompletionRecord[]>(() => loadCompletions())
  const [, setStreak] = useState<StreakData>(() => loadStreak())

  // Resume CTA: show on first load if bookmark exists
  const [showResumeCTA, setShowResumeCTA] = useState(false)

  // Stats dashboard
  const [statsDashboardOpen, setStatsDashboardOpen] = useState(false)

  // Reading plan
  const [readingPlan, setReadingPlan] = useState<ReadingPlan | null>(() => {
    try { return JSON.parse(localStorage.getItem(PLAN_KEY) || 'null') } catch { return null }
  })

  // Book complete toast
  const [bookCompleteMessage, setBookCompleteMessage] = useState<string | null>(null)

  // Scroll progress (lifted from Reader)
  const [scrollProgress, setScrollProgress] = useState(0)

  // Immersive reading mode
  const [isImmersive, setIsImmersive] = useState(false)

  // Highlights — migrate legacy color names to semantic names on load
  const [highlights, setHighlights] = useState<Highlight[]>(() => {
    const LEGACY_COLOR_MAP: Record<LegacyHighlightColor, HighlightColor> = {
      yellow: 'important',
      green:  'comfort',
      blue:   'question',
      red:    'prayer',
    }
    try {
      const raw: Array<Highlight & { color: HighlightColor | LegacyHighlightColor }> =
        JSON.parse(localStorage.getItem(HIGHLIGHTS_KEY) || '[]')
      return raw.map(h => ({
        ...h,
        color: (LEGACY_COLOR_MAP as Record<string, HighlightColor>)[h.color] ?? h.color,
      })) as Highlight[]
    }
    catch { return [] }
  })

  // Reading settings popover (toolbar)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Search modal
  const [searchOpen, setSearchOpen] = useState(false)

  // More menu (Layer 2 features)
  const [moreOpen, setMoreOpen] = useState(false)

  // First-run feature guide; can be reopened from MoreMenu.
  const [featureGuideOpen, setFeatureGuideOpen] = useState(() => {
    try { return localStorage.getItem(FEATURE_GUIDE_KEY) !== 'true' }
    catch { return true }
  })

  const closeFeatureGuide = useCallback(() => {
    try { localStorage.setItem(FEATURE_GUIDE_KEY, 'true') } catch {}
    setFeatureGuideOpen(false)
  }, [])

  // Chapter grid (mobile bottom nav tap)
  const [chapterGridOpen, setChapterGridOpen] = useState(false)

  // Reading settings (persisted)
  const [verseNumStyle, setVerseNumStyle] = useState<'show' | 'fade' | 'hide'>(() => {
    try {
      const v = localStorage.getItem(VERSE_NUM_KEY)
      return v === 'fade' || v === 'hide' ? v : 'show'
    } catch { return 'show' }
  })
  const [lineSpacing, setLineSpacing] = useState<'comfortable' | 'loose'>(() => {
    try {
      return localStorage.getItem(LINE_SPACING_KEY) === 'loose' ? 'loose' : 'comfortable'
    } catch { return 'comfortable' }
  })

  const handleSetDark = useCallback((isDark: boolean) => {
    setDark(isDark)
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light') } catch { /* ignore */ }
  }, [])

  const handleSetFontSize = useCallback((size: number) => {
    setFontSize(size)
    try { localStorage.setItem(FONT_SIZE_KEY, String(size)) } catch { /* ignore */ }
  }, [])

  const handleSetVerseNumStyle = useCallback((style: 'show' | 'fade' | 'hide') => {
    setVerseNumStyle(style)
    try { localStorage.setItem(VERSE_NUM_KEY, style) } catch { /* ignore */ }
  }, [])

  const handleSetLineSpacing = useCallback((spacing: 'comfortable' | 'loose') => {
    setLineSpacing(spacing)
    try { localStorage.setItem(LINE_SPACING_KEY, spacing) } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    Promise.all([
      fetch(`${base}data/ckjv.json`).then(r => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${base}data/jasher.json`).then(r => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([c, j]) => {
      setCkjv(c)
      setJasher(j)
      let restored = false
      if (c && Array.isArray(c.books) && c.books.length > 0) {
        try {
          const bm: BookMark = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || 'null')
          if (bm) {
            if (bm.sourceId === 'ckjv' && bm.bookId != null) {
              const book = c.books.find((b: Book) => b.id === bm.bookId)
              if (book && Array.isArray(book.chapters) && book.chapters.length > 0) {
                setSource('ckjv')
                setActiveBook(book)
                setActiveChapter(book.chapters[bm.chapter - 1] ?? book.chapters[0])
                restored = true
                setShowResumeCTA(true)
              }
            } else if (bm.sourceId === 'jasher' && j && Array.isArray(j.chapters) && j.chapters.length > 0) {
              setSource('jasher')
              setActiveChapter(j.chapters[bm.chapter - 1] ?? j.chapters[0])
              restored = true
              setShowResumeCTA(true)
            }
          }
        } catch { /* ignore */ }
        if (!restored) {
          const gen = c.books[0]
          setActiveBook(gen)
          setActiveChapter(gen.chapters[0])
        }
      }
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    const meta = document.getElementById('theme-color-meta')
    if (meta) meta.setAttribute('content', dark ? '#161513' : '#F7F4EE')
  }, [dark])

  // Close settings or history popover on Escape
  useEffect(() => {
    if (!settingsOpen && !historyOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false)
        setHistoryOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [settingsOpen, historyOpen])

  const saveBookmark = useCallback((bm: BookMark) => {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bm))
  }, [])

  // Record completion for the current chapter
  const recordCompletion = useCallback((
    src: 'ckjv' | 'jasher',
    chapter: Chapter,
    book?: Book | null
  ) => {
    // Update streak
    setStreak(prev => updateStreak(prev))

    setCompletions(prev => {
      const record: CompletionRecord = {
        sourceId: src,
        bookId: book?.id as number | undefined,
        bookName: book?.name,
        chapter: chapter.number,
        completedAt: new Date().toISOString(),
      }
      // Update existing or append
      const idx = prev.findIndex(
        r => r.sourceId === src &&
          r.chapter === chapter.number &&
          (src === 'jasher' ? true : r.bookId === (book?.id as number | undefined))
      )
      let next: CompletionRecord[]
      if (idx >= 0) {
        next = [...prev]
        next[idx] = record
      } else {
        next = [...prev, record]
      }
      saveCompletions(next)

      // Check book completion (CKJV only)
      if (src === 'ckjv' && book && ckjv) {
        const bookComps = next.filter(r => r.sourceId === 'ckjv' && r.bookId === (book.id as number))
        if (bookComps.length >= book.chapters.length) {
          // Was it just completed now? (prev didn't have enough)
          const prevBookComps = prev.filter(r => r.sourceId === 'ckjv' && r.bookId === (book.id as number))
          if (prevBookComps.length < book.chapters.length) {
            setBookCompleteMessage(`已完成《${book.name}》的閱讀記錄`)
            setTimeout(() => setBookCompleteMessage(null), 2600)
          }
        }
      }

      return next
    })
  }, [ckjv])

  const handleSetPlan = useCallback((plan: ReadingPlan) => {
    setReadingPlan(plan)
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan))
  }, [])

  const handleClearPlan = useCallback(() => {
    setReadingPlan(null)
    localStorage.removeItem(PLAN_KEY)
  }, [])

  const saveHighlight = useCallback((h: Highlight) => {
    setHighlights(prev => {
      const filtered = prev.filter(x => !(x.sourceId === h.sourceId && x.bookId === h.bookId && x.chapter === h.chapter && x.verse === h.verse))
      const next = [...filtered, h]
      localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const removeHighlight = useCallback((sourceId: string, bookId: number | undefined, chapter: number, verse: number) => {
    setHighlights(prev => {
      const next = prev.filter(x => !(x.sourceId === sourceId && x.bookId === bookId && x.chapter === chapter && x.verse === verse))
      localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const selectCkjvChapter = useCallback((book: Book, chapter: Chapter, verse?: number) => {
    setSource('ckjv')
    setActiveBook(book)
    setActiveChapter(chapter)
    setTargetVerse(verse ?? null)
    saveBookmark({ sourceId: 'ckjv', bookId: book.id as number, chapter: chapter.number, verse: verse ?? 1 })
    setSidebarOpen(false)
    setMainView('scripture')
  }, [saveBookmark])

  const selectJasherChapter = useCallback((chapter: Chapter, verse?: number) => {
    setSource('jasher')
    setActiveBook(null)
    setActiveChapter(chapter)
    setTargetVerse(verse ?? null)
    saveBookmark({ sourceId: 'jasher', chapter: chapter.number, verse: verse ?? 1 })
    setSidebarOpen(false)
    setMainView('scripture')
  }, [saveBookmark])

  const selectBookBackground = useCallback((bookName: string) => {
    setBgBookName(bookName)
    setMainView('book-background')
  }, [])

  const selectBookCourses = useCallback((bookName: string) => {
    setCoursesBookName(bookName)
    setMainView('book-courses')
  }, [])

  const handleJumpTo = useCallback((
    sourceId: 'ckjv' | 'jasher',
    bookId: number | undefined,
    chapter: number,
    verse?: number
  ) => {
    if (sourceId === 'jasher' && jasher) {
      const ch = jasher.chapters.find(c => c.number === chapter)
      if (ch) selectJasherChapter(ch, verse)
    } else if (sourceId === 'ckjv' && ckjv && bookId != null) {
      const book = ckjv.books.find(b => b.id === bookId)
      if (book) {
        const ch = book.chapters.find(c => c.number === chapter)
        if (ch) selectCkjvChapter(book, ch, verse)
      }
    }
  }, [ckjv, jasher, selectCkjvChapter, selectJasherChapter])

  // --- Chapter navigation logic ---
  const handlePrevChapter = useCallback(() => {
    if (source === 'jasher' && jasher && activeChapter) {
      const idx = jasher.chapters.findIndex(c => c.number === activeChapter.number)
      if (idx > 0) selectJasherChapter(jasher.chapters[idx - 1])
    } else if (source === 'ckjv' && ckjv && activeBook && activeChapter) {
      const chIdx = activeBook.chapters.findIndex(c => c.number === activeChapter.number)
      if (chIdx > 0) {
        selectCkjvChapter(activeBook, activeBook.chapters[chIdx - 1])
      } else {
        // go to previous book's last chapter
        const bIdx = ckjv.books.findIndex(b => b.id === activeBook.id)
        if (bIdx > 0) {
          const prevBook = ckjv.books[bIdx - 1]
          selectCkjvChapter(prevBook, prevBook.chapters[prevBook.chapters.length - 1])
        }
      }
    }
  }, [source, jasher, ckjv, activeBook, activeChapter, selectJasherChapter, selectCkjvChapter])

  const handleNextChapter = useCallback(() => {
    // Record completion for current chapter before navigating
    if (activeChapter) {
      recordCompletion(source, activeChapter, activeBook)
    }
    if (source === 'jasher' && jasher && activeChapter) {
      const idx = jasher.chapters.findIndex(c => c.number === activeChapter.number)
      if (idx < jasher.chapters.length - 1) selectJasherChapter(jasher.chapters[idx + 1])
    } else if (source === 'ckjv' && ckjv && activeBook && activeChapter) {
      const chIdx = activeBook.chapters.findIndex(c => c.number === activeChapter.number)
      if (chIdx < activeBook.chapters.length - 1) {
        selectCkjvChapter(activeBook, activeBook.chapters[chIdx + 1])
      } else {
        // go to next book's first chapter
        const bIdx = ckjv.books.findIndex(b => b.id === activeBook.id)
        if (bIdx < ckjv.books.length - 1) {
          const nextBook = ckjv.books[bIdx + 1]
          selectCkjvChapter(nextBook, nextBook.chapters[0])
        }
      }
    }
  }, [source, jasher, ckjv, activeBook, activeChapter, selectJasherChapter, selectCkjvChapter, recordCompletion])

  // Keyboard shortcuts: f/F = toggle immersive, ArrowLeft/Right = chapter nav (only when no modal is open)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') {
        if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
        e.preventDefault()
        setSearchOpen(v => !v)
        return
      }
      if (searchOpen || moreOpen || statsDashboardOpen || featureGuideOpen) return
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      if (mainView !== 'scripture') return
      if (e.key === 'f' || e.key === 'F') {
        setIsImmersive(v => !v)
      } else if (e.key === 'ArrowLeft') {
        handlePrevChapter()
      } else if (e.key === 'ArrowRight') {
        handleNextChapter()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handlePrevChapter, handleNextChapter, searchOpen, moreOpen, statsDashboardOpen, featureGuideOpen, mainView])

  // When entering immersive mode, close sidebar
  useEffect(() => {
    if (isImmersive) {
      setSidebarOpen(false)
    }
  }, [isImmersive])

  // Check if current chapter is already completed
  const isCurrentCompleted = (() => {
    if (!activeChapter) return false
    return completions.some(
      r => r.sourceId === source &&
        r.chapter === activeChapter.number &&
        (source === 'jasher' ? true : r.bookId === (activeBook?.id as number | undefined))
    )
  })()

  const handleMarkComplete = useCallback(() => {
    if (activeChapter && !isCurrentCompleted) {
      recordCompletion(source, activeChapter, activeBook)
    }
  }, [source, activeChapter, activeBook, recordCompletion, isCurrentCompleted])

  const hasPrev = (() => {
    if (!activeChapter) return false
    if (source === 'jasher' && jasher) {
      const idx = jasher.chapters.findIndex(c => c.number === activeChapter.number)
      return idx > 0
    }
    if (source === 'ckjv' && ckjv && activeBook) {
      const chIdx = activeBook.chapters.findIndex(c => c.number === activeChapter.number)
      if (chIdx > 0) return true
      const bIdx = ckjv.books.findIndex(b => b.id === activeBook.id)
      return bIdx > 0
    }
    return false
  })()

  const hasNext = (() => {
    if (!activeChapter) return false
    if (source === 'jasher' && jasher) {
      const idx = jasher.chapters.findIndex(c => c.number === activeChapter.number)
      return idx < jasher.chapters.length - 1
    }
    if (source === 'ckjv' && ckjv && activeBook) {
      const chIdx = activeBook.chapters.findIndex(c => c.number === activeChapter.number)
      if (chIdx < activeBook.chapters.length - 1) return true
      const bIdx = ckjv.books.findIndex(b => b.id === activeBook.id)
      return bIdx < ckjv.books.length - 1
    }
    return false
  })()

  // Format a completion record for display
  const formatCompletion = (r: CompletionRecord) => {
    const d = new Date(r.completedAt)
    const dateStr = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    const bookLabel = r.sourceId === 'jasher' ? '雅煞珥書' : (r.bookName ?? '未知')
    return { bookLabel, dateStr }
  }

  const sortedCompletions = [...completions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  )

  // Bookmark for Resume CTA
  let bookmark: BookMark | null = null
  try {
    bookmark = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || 'null')
  } catch { /* ignore */ }

  const resumeBookName =
    bookmark?.sourceId === 'ckjv'
      ? (ckjv?.books.find(b => b.id === bookmark!.bookId)?.name ?? '')
      : '雅煞珥書'
  const resumeChapter = bookmark?.chapter ?? 1

  // Hide resume CTA when already at bookmark position
  const isAtBookmark = bookmark
    ? source === bookmark.sourceId && activeChapter?.number === bookmark.chapter &&
      (bookmark.sourceId === 'jasher' || (activeBook?.id === bookmark.bookId))
    : false

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-dvh bg-stone-50 dark:bg-[#161513] text-stone-400 dark:text-[#B3ABA0]">
        <p className="text-xs font-semibold tracking-[0.24em] text-stone-400 dark:text-[#B3ABA0]">你的人生</p>
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-stone-200 border-t-[#3D6147] dark:border-[#312D28] dark:border-t-[#82B68F]" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-stone-50 dark:bg-[#161513]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {/* Book complete toast — quiet sage/stone pill */}
      {bookCompleteMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-[70] px-4 py-2.5 rounded-xl border border-[#3D6147]/30 dark:border-[#82B68F]/30 bg-stone-50/95 dark:bg-[#26231F]/95 backdrop-blur-sm text-[#3D6147] dark:text-[#82B68F] text-xs font-medium shadow-lg animate-slideUp pointer-events-none"
        >
          {bookCompleteMessage}
        </div>
      )}

      {/* Reading Review */}
      <ReadingReview
        isOpen={statsDashboardOpen}
        onClose={() => setStatsDashboardOpen(false)}
        completions={completions}
        ckjv={ckjv}
        readingPlan={readingPlan}
        onSetPlan={handleSetPlan}
        onClearPlan={handleClearPlan}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        ckjv={ckjv}
        onJumpTo={handleJumpTo}
      />

      {/* Feature Guide */}
      <FeatureGuide
        isOpen={featureGuideOpen}
        onClose={closeFeatureGuide}
      />

      {/* Inner layout row */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

      {/* Sidebar — desktop: always visible; mobile: overlay; hidden in devotional/immersive */}
      <div className={`flex h-full shrink-0 transition-all duration-300 ${
        mainView === 'devotional' ? 'hidden' : isImmersive ? 'sm:hidden' : ''
      }`}>
      <Sidebar
        ckjv={ckjv}
        jasher={jasher}
        source={source}
        activeBook={activeBook}
        activeChapter={activeChapter}
        onSelectCkjvChapter={selectCkjvChapter}
        onSelectJasherChapter={selectJasherChapter}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        completions={completions}
        currentChapterLabel={
          source === 'ckjv' && activeBook && activeChapter
            ? `${activeBook.name} · 第 ${activeChapter.number} 章`
            : activeChapter ? `雅煞珥書 · 第 ${activeChapter.number} 章` : ''
        }
        onSelectBookBackground={selectBookBackground}
        onSelectBookCourses={selectBookCourses}
      />
      </div>

      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/35 backdrop-blur-[1px] sm:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* History panel overlay */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]"
          onClick={() => setHistoryOpen(false)}
          aria-hidden="true"
        />
      )}
      {historyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="已讀記錄"
          className="fixed top-14 right-3 z-50 w-[min(calc(100vw-1.5rem),21rem)] max-h-[70vh] flex flex-col rounded-2xl shadow-editorial dark:shadow-editorial-dark border border-stone-200 dark:border-[#312D28] bg-paper dark:bg-[#26231F] overflow-hidden origin-top-right animate-popoverIn"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200/80 dark:border-[#312D28] shrink-0">
            <div>
              <span className="text-sm font-medium text-stone-500 dark:text-[#EAE4D8]">已讀記錄</span>
              {sortedCompletions.length > 0 && (
                <span className="ml-2 text-[11px] text-stone-400 dark:text-[#8E867B] tabular-nums">
                  {sortedCompletions.length} 章
                </span>
              )}
            </div>
            <button
              onClick={() => setHistoryOpen(false)}
              aria-label="關閉已讀記錄"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.95]"
            >
              <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
                <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-1.5">
            {sortedCompletions.length === 0 ? (
              <p className="px-4 py-8 text-sm text-stone-400 dark:text-[#8E867B] text-center">尚無已讀記錄</p>
            ) : (
              sortedCompletions.map((r, i) => {
                const { bookLabel, dateStr } = formatCompletion(r)
                return (
                  <button
                    key={`${r.sourceId}-${r.bookId ?? 'j'}-${r.chapter}-${i}`}
                    onClick={() => {
                      handleJumpTo(r.sourceId, r.bookId, r.chapter)
                      setHistoryOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-stone-100 dark:hover:bg-[#1A1815] transition-colors"
                  >
                    <span className="text-sm text-stone-500 dark:text-[#EAE4D8]">
                      {bookLabel} · 第 {r.chapter} 章
                    </span>
                    <span className="text-[11px] text-stone-400 dark:text-[#8E867B] ml-2 shrink-0 tabular-nums">{dateStr}</span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Toolbar */}
        <header className={`relative flex items-center justify-between px-3 sm:px-4 h-12 border-b border-stone-200/70 dark:border-[#312D28]/70 bg-stone-50/90 dark:bg-[#161513]/90 backdrop-blur-sm shrink-0 transition-opacity duration-200 ${isImmersive ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          {/* Center site title — shown on mobile, or on desktop when sidebar is hidden (devotional) */}
          <div className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none select-none leading-none ${mainView === 'devotional' ? '' : 'sm:hidden'}`}>
            <span className="text-[11px] font-semibold tracking-[0.22em] text-stone-500 dark:text-[#B3ABA0]">你的人生</span>
            <span className="text-[10px] text-[#6E675E] dark:text-[#8E867B] mt-0.5" style={{ fontFamily: 'cursive', fontStyle: 'italic' }}>Your Life</span>
          </div>
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Hamburger — mobile only, when sidebar is applicable */}
            {(mainView === 'scripture' || mainView === 'book-background' || mainView === 'book-courses') && (
              <button
                onClick={() => setSidebarOpen(o => !o)}
                className="sm:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] transition-colors active:scale-[0.95]"
                aria-label="開啟目錄"
                aria-expanded={sidebarOpen}
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M3 5.5h14M3 10h14M3 14.5h14" />
                </svg>
              </button>
            )}

            {mainView === 'scripture' && (
              <span className="hidden sm:inline text-sm font-medium text-stone-500 dark:text-[#EAE4D8] tracking-wide truncate">
                {source === 'ckjv' && activeBook
                  ? `${activeBook.name} · 第 ${activeChapter?.number ?? ''} 章`
                  : source === 'jasher' && activeChapter
                  ? `雅煞珥書 · 第 ${activeChapter.number} 章`
                  : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {mainView === 'scripture' && (
              <>
                {/* 搜尋 */}
                <button
                  onClick={() => setSearchOpen(o => !o)}
                  className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200/80 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] hover:text-stone-500 dark:hover:text-[#EAE4D8] transition-colors active:scale-[0.95]"
                  title="搜尋經文（/ 或 ⌘K）"
                  aria-label="搜尋經文"
                >
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
                {/* 沉浸模式 */}
                <button
                  onClick={() => setIsImmersive(v => !v)}
                  className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200/80 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] hover:text-stone-500 dark:hover:text-[#EAE4D8] transition-colors active:scale-[0.95]"
                  title="沉浸閱讀（F）"
                  aria-label="沉浸閱讀"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                </button>
              </>
            )}
            {/* 閱讀設定 — visible in scripture & devotional */}
            {(mainView === 'scripture' || mainView === 'devotional') && (
              <button
                onClick={() => setSettingsOpen(o => !o)}
                aria-label="閱讀設定"
                aria-expanded={settingsOpen}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors active:scale-[0.95] ${
                  settingsOpen
                    ? 'border-[#3D6147] dark:border-[#82B68F]/60 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                    : 'border-stone-200/80 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] hover:text-stone-500 dark:hover:text-[#EAE4D8]'
                }`}
                title="閱讀設定"
              >
                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <circle cx="10" cy="10" r="3"/>
                  <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M3.6 3.6l1.4 1.4M15 15l1.4 1.4M3.6 16.4L5 15M15 5l1.4-1.4"/>
                </svg>
              </button>
            )}
            {/* 更多 */}
            <button
              onClick={() => setMoreOpen(o => !o)}
              aria-label="更多功能"
              aria-expanded={moreOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200/80 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] hover:text-stone-500 dark:hover:text-[#EAE4D8] transition-colors active:scale-[0.95]"
              title="更多功能"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <circle cx="4.5" cy="10" r="1.4"/>
                <circle cx="10" cy="10" r="1.4"/>
                <circle cx="15.5" cy="10" r="1.4"/>
              </svg>
            </button>
          </div>
          {/* Scroll progress hairline — scripture mode only */}
          {mainView === 'scripture' && (
            <div
              className="absolute bottom-0 left-0 h-[2px] bg-[#3D6147]/80 dark:bg-[#82B68F]/80 pointer-events-none transition-[width] duration-75"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          )}
        </header>

        {mainView === 'scripture' && (
          <>
            <Reader
              chapter={activeChapter}
              fontSize={FONT_SIZES[fontSize]}
              onPrevChapter={handlePrevChapter}
              onNextChapter={handleNextChapter}
              hasPrev={hasPrev}
              hasNext={hasNext}
              chapterTitle={
                source === 'ckjv' && activeBook
                  ? `${activeBook.name}·第${activeChapter?.number}章`
                  : source === 'jasher' && activeChapter
                  ? `雅煞珥·第${activeChapter.number}章`
                  : ''
              }
              bookName={
                source === 'ckjv' && activeBook
                  ? activeBook.name
                  : '雅煞珥書'
              }
              onMarkComplete={handleMarkComplete}
              isCompleted={isCurrentCompleted}
              showResumeCTA={showResumeCTA && !isAtBookmark}
              resumeBookName={resumeBookName}
              resumeChapter={resumeChapter}
              onDismissResumeCTA={() => setShowResumeCTA(false)}
              onScrollProgress={setScrollProgress}
              isImmersive={isImmersive}
              onToggleImmersive={() => setIsImmersive(v => !v)}
              onOpenChapterGrid={() => setChapterGridOpen(true)}
              highlights={highlights.filter(h =>
                h.sourceId === source &&
                h.bookId === (activeBook?.id as number | undefined) &&
                h.chapter === (activeChapter?.number ?? -1)
              )}
              onHighlight={saveHighlight}
              onRemoveHighlight={removeHighlight}
              currentSource={source}
              currentBookId={activeBook?.id as number | undefined}
              verseNumStyle={verseNumStyle}
              lineSpacing={lineSpacing}
              targetVerse={targetVerse}
              onClearTargetVerse={() => setTargetVerse(null)}
            />
            {/* Mobile chapter nav — in-flow, above bottom nav */}
            {!isImmersive && (
              <div className="sm:hidden shrink-0 flex flex-col bg-stone-50/95 dark:bg-[#161513]/95 backdrop-blur-sm border-t border-stone-200/80 dark:border-[#312D28]">
                <div className="flex items-center">
                  <button
                    onClick={handlePrevChapter}
                    disabled={!hasPrev}
                    aria-label="上一章"
                    className={`flex items-center justify-center w-14 h-11 text-xl shrink-0 transition-colors active:scale-[0.95]
                      ${hasPrev ? 'text-stone-400 dark:text-[#B3ABA0]' : 'text-stone-200 dark:text-[#3B3630]'}`}
                  >
                    ‹
                  </button>
                  <button
                    onClick={() => setChapterGridOpen(true)}
                    aria-label="切換章節"
                    className="flex-1 h-11 flex items-center justify-center gap-1.5 text-sm font-medium text-stone-500 dark:text-[#D6CFC4] hover:bg-stone-100 dark:hover:bg-[#26231F] transition-colors active:scale-[0.98]"
                  >
                    <span>
                      {source === 'ckjv' && activeBook && activeChapter
                        ? `${activeBook.name} · 第 ${activeChapter.number} 章`
                        : activeChapter ? `雅煞珥 · 第 ${activeChapter.number} 章` : ''}
                    </span>
                    <span className="text-[10px] text-[#6E675E] dark:text-[#8E867B]" aria-hidden="true">▾</span>
                  </button>
                  <button
                    onClick={handleNextChapter}
                    disabled={!hasNext}
                    aria-label="下一章"
                    className={`flex items-center justify-center w-14 h-11 text-xl shrink-0 transition-colors active:scale-[0.95]
                      ${hasNext ? 'text-stone-400 dark:text-[#B3ABA0]' : 'text-stone-200 dark:text-[#3B3630]'}`}
                  >
                    ›
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {mainView === 'devotional' && (
          <MainDevotional
            ckjv={ckjv}
            onNavigate={(book, chapter) => {
              selectCkjvChapter(book, chapter)
              setMainView('scripture')
              setSidebarOpen(false)
            }}
            fontSize={FONT_SIZES[fontSize]}
            verseNumStyle={verseNumStyle}
            lineSpacing={lineSpacing}
          />
        )}

        {mainView === 'book-background' && bgBookName && (
          <MainBookBackground
            bookName={bgBookName}
            onBack={() => setMainView('scripture')}
            onOpenFirstChapter={() => {
              const book = ckjv?.books.find(b => b.name === bgBookName)
              if (book && book.chapters[0]) selectCkjvChapter(book, book.chapters[0])
            }}
          />
        )}

        {mainView === 'book-courses' && coursesBookName && (
          <MainBookCourses
            bookName={coursesBookName}
            onBack={() => setMainView('scripture')}
          />
        )}

        {mainView === 'curriculum' && (
          <MainCurriculum
            onBack={() => setMainView('scripture')}
            onTimeline={() => setMainView('timeline')}
          />
        )}

        {mainView === 'timeline' && (
          <MainTimeline
            ckjv={ckjv}
            onBack={() => setMainView('curriculum')}
            onOpenBook={(book) => {
              if (book.chapters[0]) selectCkjvChapter(book, book.chapters[0])
            }}
            onOpenPeriod={(periodId) => {
              setTimelinePeriodId(periodId)
              setMainView('timeline-detail')
            }}
          />
        )}

        {mainView === 'timeline-detail' && timelinePeriodId && (
          <MainTimelineDeepDive
            periodId={timelinePeriodId}
            ckjv={ckjv}
            onBack={() => setMainView('timeline')}
            onOpenBook={(book, chapterNumber = 1) => {
              const chapter = book.chapters.find(ch => ch.number === chapterNumber) ?? book.chapters[0]
              if (chapter) selectCkjvChapter(book, chapter)
            }}
          />
        )}

        {mainView === 'church-history' && (
          <MainChurchHistory
            onBack={() => setMainView('scripture')}
            onOpenPeriod={(periodId) => {
              setChurchHistoryPeriodId(periodId)
              setMainView('church-history-detail')
            }}
          />
        )}

        {mainView === 'church-history-detail' && churchHistoryPeriodId && (
          <MainChurchHistoryPeriod
            periodId={churchHistoryPeriodId}
            onBack={() => setMainView('church-history')}
          />
        )}

        {mainView === 'church-music-history' && (
          <MainChurchMusicHistory
            onBack={() => setMainView('scripture')}
            onOpenPeriod={(periodId) => {
              setChurchMusicHistoryPeriodId(periodId)
              setMainView('church-music-history-detail')
            }}
          />
        )}

        {mainView === 'church-music-history-detail' && churchMusicHistoryPeriodId && (
          <MainChurchMusicHistoryPeriod
            periodId={churchMusicHistoryPeriodId}
            onBack={() => setMainView('church-music-history')}
          />
        )}

        {mainView === 'apostles-creed' && (
          <MainApostlesCreed
            onBack={() => setMainView('scripture')}
            onOpenArticle={(articleId) => {
              setApostlesCreedArticleId(articleId)
              setMainView('apostles-creed-article')
            }}
          />
        )}

        {mainView === 'apostles-creed-article' && apostlesCreedArticleId && (
          <MainApostlesCreedArticle
            articleId={apostlesCreedArticleId}
            onBack={() => setMainView('apostles-creed')}
            onOpenArticle={setApostlesCreedArticleId}
          />
        )}

        {mainView === 'lords-prayer' && (
          <MainLordsPrayer
            onBack={() => setMainView('scripture')}
            onOpenPetition={(petitionId) => {
              setLordsPrayerPetitionId(petitionId)
              setMainView('lords-prayer-petition')
            }}
          />
        )}

        {mainView === 'lords-prayer-petition' && lordsPrayerPetitionId && (
          <MainLordsPrayerPetition
            petitionId={lordsPrayerPetitionId}
            onBack={() => setMainView('lords-prayer')}
            onOpenPetition={setLordsPrayerPetitionId}
          />
        )}
      </div>

      {/* More menu */}
      <MoreMenu
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        onHistory={() => { setHistoryOpen(true); setMoreOpen(false) }}
        onStats={() => { setStatsDashboardOpen(true); setMoreOpen(false) }}
        onSearch={() => setSearchOpen(true)}
        onSettings={() => setSettingsOpen(true)}
        onToggleImmersive={() => setIsImmersive(v => !v)}
        onCurriculum={() => { setMainView('curriculum'); setMoreOpen(false); setSidebarOpen(false) }}
        onTimeline={() => { setMainView('timeline'); setMoreOpen(false); setSidebarOpen(false) }}
        onFeatureGuide={() => setFeatureGuideOpen(true)}
        onChurchHistory={() => { setMainView('church-history'); setMoreOpen(false); setSidebarOpen(false) }}
        onChurchMusicHistory={() => { setMainView('church-music-history'); setMoreOpen(false); setSidebarOpen(false) }}
        onApostlesCreed={() => { setMainView('apostles-creed'); setMoreOpen(false); setSidebarOpen(false) }}
        onLordsPrayer={() => { setMainView('lords-prayer'); setMoreOpen(false); setSidebarOpen(false) }}
        showScriptureTools={mainView === 'scripture'}
        showReadingSettings={mainView === 'devotional'}
        activeView={mainView}
      />

      {/* 閱讀設定 popover — fixed + origin-top-right to avoid iOS clipping */}
      {settingsOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setSettingsOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="閱讀設定"
            className="fixed top-14 right-3 z-50 w-64 bg-paper dark:bg-[#26231F] border border-stone-200 dark:border-[#312D28] rounded-2xl shadow-editorial dark:shadow-editorial-dark p-4 space-y-4 origin-top-right animate-popoverIn"
          >
            <div>
              <div className="text-[11px] font-semibold text-[#6E675E] dark:text-[#8E867B] mb-2 uppercase tracking-[0.16em]">文字大小</div>
              <div className="flex gap-1.5">
                {(['小', '中', '大'] as const).map((label, i) => (
                  <button
                    key={i}
                    onClick={() => handleSetFontSize(i)}
                    aria-pressed={fontSize === i}
                    className={`flex-1 h-9 text-xs font-medium rounded-lg border transition-colors active:scale-[0.97] ${
                      fontSize === i
                        ? 'border-[#3D6147] dark:border-[#82B68F]/60 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                        : 'border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#1E1C19]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#6E675E] dark:text-[#8E867B] mb-2 uppercase tracking-[0.16em]">閱讀主題</div>
              <div className="flex gap-1.5">
                {([['暖紙', false], ['燭光', true]] as [string, boolean][]).map(([label, isDark]) => (
                  <button
                    key={label}
                    onClick={() => handleSetDark(isDark)}
                    aria-pressed={dark === isDark}
                    className={`flex-1 h-9 text-xs font-medium rounded-lg border transition-colors active:scale-[0.97] inline-flex items-center justify-center gap-1.5 ${
                      dark === isDark
                        ? 'border-[#3D6147] dark:border-[#82B68F]/60 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                        : 'border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#1E1C19]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full border ${isDark ? 'bg-[#161513] border-[#474139]' : 'bg-[#F7F4EE] border-stone-300'}`} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-stone-400 dark:text-[#8E867B] mb-2 uppercase tracking-[0.18em]">節號顯示</div>
              <div className="flex gap-1.5">
                {(['show', 'fade', 'hide'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => handleSetVerseNumStyle(v)}
                    aria-pressed={verseNumStyle === v}
                    className={`flex-1 h-9 text-xs font-medium rounded-lg border transition-colors active:scale-[0.97] ${
                      verseNumStyle === v
                        ? 'border-[#3D6147] dark:border-[#82B68F]/60 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                        : 'border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#1A1815]'
                    }`}
                  >
                    {{ show: '顯示', fade: '淡化', hide: '隱藏' }[v]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-stone-400 dark:text-[#8E867B] mb-2 uppercase tracking-[0.18em]">行距</div>
              <div className="flex gap-1.5">
                {(['comfortable', 'loose'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => handleSetLineSpacing(v)}
                    aria-pressed={lineSpacing === v}
                    className={`flex-1 h-9 text-xs font-medium rounded-lg border transition-colors active:scale-[0.97] ${
                      lineSpacing === v
                        ? 'border-[#3D6147] dark:border-[#82B68F]/60 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                        : 'border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#1A1815]'
                    }`}
                  >
                    {{ comfortable: '舒適', loose: '寬鬆' }[v]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold text-stone-400 dark:text-[#8E867B] mb-2 uppercase tracking-[0.18em]">開啟時預設頁面</div>
              <div className="flex gap-1.5">
                {(['scripture', 'devotional'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => {
                      setDefaultView(v)
                      localStorage.setItem(DEFAULT_VIEW_KEY, v)
                    }}
                    aria-pressed={defaultView === v}
                    className={`flex-1 h-9 text-xs font-medium rounded-lg border transition-colors active:scale-[0.97] ${
                      defaultView === v
                        ? 'border-[#3D6147] dark:border-[#82B68F]/60 text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                        : 'border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#1A1815]'
                    }`}
                  >
                    {{ scripture: '經文', devotional: '靈修' }[v]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Chapter grid (mobile bottom nav tap) */}
      {mainView === 'scripture' && (
        <ChapterGrid
        isOpen={chapterGridOpen}
        onClose={() => setChapterGridOpen(false)}
        title={source === 'ckjv' && activeBook ? activeBook.name : '雅煞珥書'}
        chapters={
          source === 'ckjv' && activeBook
            ? activeBook.chapters
            : (jasher?.chapters ?? [])
        }
        activeChapterNum={activeChapter?.number ?? null}
        completedNums={new Set(
          completions
            .filter(r =>
              source === 'ckjv'
                ? r.sourceId === 'ckjv' && r.bookId === (activeBook?.id as number | undefined)
                : r.sourceId === 'jasher'
            )
            .map(r => r.chapter)
        )}
        onSelect={ch => {
          if (source === 'ckjv' && activeBook) selectCkjvChapter(activeBook, ch)
          else selectJasherChapter(ch)
        }}
        />
      )}

      </div> {/* end inner layout row */}

      {/* Bottom nav */}
      {!isImmersive && (
        <BottomNav
          mainView={(mainView === 'book-background' || mainView === 'book-courses' || mainView === 'curriculum' || mainView === 'timeline' || mainView === 'timeline-detail' || mainView === 'church-history' || mainView === 'church-history-detail' || mainView === 'church-music-history' || mainView === 'church-music-history-detail' || mainView === 'apostles-creed' || mainView === 'apostles-creed-article' || mainView === 'lords-prayer' || mainView === 'lords-prayer-petition') ? 'scripture' : mainView}
          onMainViewChange={(view) => {
            setMainView(view)
            setSidebarOpen(false)
            setSettingsOpen(false)
            setSearchOpen(false)
            if (view === 'devotional') setChapterGridOpen(false)
          }}
        />
      )}
    </div>
  )
}

export default App
