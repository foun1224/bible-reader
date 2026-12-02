import { useEffect, useMemo, useRef, useState } from 'react'
import type { Chapter, Highlight, HighlightColor, ReflectionNote } from '../types'

const REFLECTION_KEY = 'bible-reader-reflections'

const COLOR_BG: Record<HighlightColor, string> = {
  important: 'bg-[#F3E5C3] dark:bg-[#3B311E]',
  comfort:   'bg-[#DCEAD9] dark:bg-[#223326]',
  question:  'bg-[#DCE7F0] dark:bg-[#202F3B]',
  prayer:    'bg-[#F2DFE0] dark:bg-[#3A2629]',
}

const COLOR_DOT: Record<HighlightColor, string> = {
  important: 'text-[#A37222] dark:text-[#D8A955]',
  comfort:   'text-[#3D6147] dark:text-[#82B68F]',
  question:  'text-[#3B6280] dark:text-[#82B3D6]',
  prayer:    'text-[#8F474E] dark:text-[#D88D96]',
}

const COLOR_BORDER: Record<HighlightColor, string> = {
  important: 'border-[#A37222]/60 dark:border-[#D8A955]/70',
  comfort:   'border-[#3D6147]/60 dark:border-[#82B68F]/70',
  question:  'border-[#3B6280]/60 dark:border-[#82B3D6]/70',
  prayer:    'border-[#8F474E]/60 dark:border-[#D88D96]/70',
}

const COLOR_SWATCH: Record<HighlightColor, string> = {
  important: 'bg-[#DFBE72] dark:bg-[#D8A955]',
  comfort:   'bg-[#84B390] dark:bg-[#82B68F]',
  question:  'bg-[#84AAC8] dark:bg-[#82B3D6]',
  prayer:    'bg-[#CE9298] dark:bg-[#D88D96]',
}

const COLOR_LABEL: Record<HighlightColor, string> = {
  important: '重要',
  comfort:   '安慰',
  question:  '疑問',
  prayer:    '禱告',
}

interface Props {
  chapter: Chapter | null
  fontSize: string
  onPrevChapter: () => void
  onNextChapter: () => void
  hasPrev: boolean
  hasNext: boolean
  chapterTitle: string
  bookName: string
  onMarkComplete: () => void
  isCompleted: boolean
  // Resume CTA
  showResumeCTA: boolean
  resumeBookName: string
  resumeChapter: number
  onDismissResumeCTA: () => void
  // Scroll progress callback (lifted to App)
  onScrollProgress: (v: number) => void
  // Immersive mode
  isImmersive: boolean
  onToggleImmersive: () => void
  // Chapter grid (mobile)
  onOpenChapterGrid: () => void
  // Highlights
  highlights: Highlight[]
  onHighlight: (h: Highlight) => void
  onRemoveHighlight: (sourceId: string, bookId: number | undefined, chapter: number, verse: number) => void
  currentSource: 'ckjv' | 'jasher'
  currentBookId: number | undefined
  // Reading settings
  verseNumStyle: 'show' | 'fade' | 'hide'
  lineSpacing: 'comfortable' | 'loose'
  // Optional target verse to scroll to (from SearchModal)
  targetVerse?: number | null
  onClearTargetVerse?: () => void
}

interface PickerState {
  verse: number
  verseText: string
}

function loadReflections(): ReflectionNote[] {
  try { return JSON.parse(localStorage.getItem(REFLECTION_KEY) || '[]') }
  catch { return [] }
}

function ChapterEndReflection({
  highlights,
  currentSource,
  currentBookId,
  currentChapter,
  onJumpToVerse,
  onEditHighlight,
}: {
  highlights: Highlight[]
  currentSource: 'ckjv' | 'jasher'
  currentBookId: number | undefined
  currentChapter: number
  onJumpToVerse: (verse: number) => void
  onEditHighlight: (verse: number, text: string) => void
}) {
  const chapterKey = `${currentSource}-${currentBookId ?? 'j'}-${currentChapter}`
  const [savedContent, setSavedContent] = useState('')
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState(false)
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const reflections = loadReflections()
    const note = reflections.find(
      r => r.sourceId === currentSource && r.bookId === currentBookId && r.chapter === currentChapter
    )
    const content = note?.content ?? ''
    setSavedContent(content)
    setDraft(content)
    setSaved(false)
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    }
  }, [chapterKey, currentSource, currentBookId, currentChapter])

  const isDirty = draft !== savedContent

  function save() {
    const reflections = loadReflections()
    const filtered = reflections.filter(
      r => !(r.sourceId === currentSource && r.bookId === currentBookId && r.chapter === currentChapter)
    )
    const trimmed = draft.trim()
    const next = trimmed
      ? [
          ...filtered,
          {
            sourceId: currentSource,
            bookId: currentBookId,
            chapter: currentChapter,
            content: draft,
            updatedAt: new Date().toISOString(),
          },
        ]
      : filtered
    try {
      localStorage.setItem(REFLECTION_KEY, JSON.stringify(next))
    } catch { /* ignore */ }
    setSavedContent(trimmed ? draft : '')
    if (!trimmed) setDraft('')
    setSaved(true)
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    savedTimerRef.current = setTimeout(() => setSaved(false), 1800)
  }

  const sortedHighlights = [...highlights].sort((a, b) => a.verse - b.verse)

  return (
    <section aria-label="章末反思" className="mt-14 pt-10 border-t border-stone-200/80 dark:border-[#312D28] space-y-10">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E675E] dark:text-[#8E867B]">章末留白</p>
            <h2 className="mt-1 font-serif text-lg font-medium text-stone-500 dark:text-[#EAE4D8]">本章默想</h2>
          </div>
          <span className="text-[11px] text-[#6E675E] dark:text-[#8E867B]">
            {saved ? '已儲存在此裝置' : isDirty ? '尚未儲存' : ''}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-6 text-stone-400 dark:text-[#8E867B]">
          先停留在剛才讀過的經文裡，把浮現的亮光、疑問或禱告慢慢寫下。
        </p>
        <textarea
          rows={4}
          value={draft}
          onChange={e => { setDraft(e.target.value); setSaved(false) }}
          onKeyDown={e => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault()
              save()
            }
          }}
          placeholder="這章經文讓我看見什麼？我想帶到禱告或生活裡的是什麼？"
          className="mt-3.5 w-full rounded-xl border border-stone-200/80 dark:border-[#312D28] bg-paper dark:bg-[#26231F] px-4 py-3.5 font-serif text-[15px] leading-[1.85] text-stone-500 dark:text-[#EAE4D8] placeholder-[#6E675E]/70 dark:placeholder-[#8E867B]/75 resize-y focus:outline-none focus:border-[#3D6147]/70 dark:focus:border-[#82B68F]/70 transition-colors"
        />
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <span className="hidden sm:inline text-[11px] text-[#6E675E] dark:text-[#8E867B]">
            ⌘ / Ctrl + Enter 儲存
          </span>
          <button
            onClick={save}
            disabled={!isDirty && !saved}
            className={`ml-auto rounded-full px-4 py-1.5 min-h-[36px] text-xs font-medium transition-all active:scale-[0.97] ${
              saved
                ? 'text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/15'
                : isDirty
                ? 'border border-[#3D6147]/50 dark:border-[#82B68F]/50 text-[#3D6147] dark:text-[#82B68F] hover:bg-[#3D6147]/15 dark:hover:bg-[#82B68F]/15'
                : 'text-[#6E675E] dark:text-[#8E867B] cursor-default'
            }`}
          >
            {saved ? '✓ 已儲存' : '儲存默想'}
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-medium text-stone-500 dark:text-[#EAE4D8]">本章劃線</h2>
          {sortedHighlights.length > 0 && (
            <span className="text-[11px] text-stone-400 dark:text-[#8E867B] tabular-nums">
              {sortedHighlights.length} 處註記
            </span>
          )}
        </div>
        {sortedHighlights.length === 0 ? (
          <p className="mt-2.5 text-xs leading-6 text-[#6E675E] dark:text-[#8E867B]">
            尚未標記經文。長按任何一節，即可留下劃線與短記。
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {sortedHighlights.map(h => (
              <article
                key={h.id}
                className={`border-l-2 ${COLOR_BORDER[h.color]} pl-4 py-0.5`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <button
                    onClick={() => onJumpToVerse(h.verse)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-400 dark:text-[#B3ABA0] hover:text-[#3D6147] dark:hover:text-[#82B68F] transition-colors"
                  >
                    <span className={`h-2 w-2 rounded-full ${COLOR_SWATCH[h.color]}`} aria-hidden="true" />
                    <span>第 {h.verse} 節 · {COLOR_LABEL[h.color]}</span>
                  </button>
                  <button
                    onClick={() => onEditHighlight(h.verse, h.highlightText)}
                    className="text-[11px] text-[#6E675E] dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0] transition-colors px-1.5 py-0.5 rounded"
                  >
                    編輯
                  </button>
                </div>
                <p className="font-serif text-[15px] leading-[1.85] text-stone-500 dark:text-[#D6CFC4]">{h.highlightText}</p>
                {h.note && (
                  <p className="mt-1.5 text-xs leading-6 text-stone-400 dark:text-[#B3ABA0]">
                    {h.note}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default function Reader({
  chapter, fontSize, onPrevChapter, onNextChapter, hasPrev, hasNext, chapterTitle, bookName,
  onMarkComplete, isCompleted,
  showResumeCTA, resumeBookName, resumeChapter, onDismissResumeCTA,
  onScrollProgress,
  isImmersive, onToggleImmersive,
  highlights, onHighlight, onRemoveHighlight,
  currentSource, currentBookId,
  verseNumStyle, lineSpacing,
  targetVerse, onClearTargetVerse,
}: Props) {
  const topRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const touchStartY = useRef<number>(0)
  const pressOrigin = useRef<{ x: number; y: number } | null>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [picker, setPicker] = useState<PickerState | null>(null)
  const [pickerColor, setPickerColor] = useState<HighlightColor>('important')
  const [pickerNote, setPickerNote] = useState('')
  const [copied, setCopied] = useState(false)
  const [focusedVerse, setFocusedVerse] = useState<number | null>(null)

  const estimatedMinutes = useMemo(() => {
    if (!chapter) return 1
    const chars = chapter.verses.reduce((sum, v) => sum + v.text.length, 0)
    return Math.max(1, Math.round(chars / 260))
  }, [chapter])

  // Reset scroll and progress when chapter changes (unless jumping to a specific verse)
  useEffect(() => {
    if (!targetVerse) {
      onScrollProgress(0)
      scrollRef.current?.scrollTo(0, 0)
    }
  }, [chapter])

  // Scroll to target verse (e.g. from SearchModal)
  useEffect(() => {
    if (!targetVerse || !chapter || !scrollRef.current) return
    const timer = setTimeout(() => {
      const el = scrollRef.current?.querySelector(`[data-verse="${targetVerse}"]`) as HTMLElement | null
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        setFocusedVerse(targetVerse)
        setTimeout(() => setFocusedVerse(v => (v === targetVerse ? null : v)), 2200)
      }
      onClearTargetVerse?.()
    }, 60)
    return () => clearTimeout(timer)
  }, [targetVerse, chapter, onClearTargetVerse])

  // Close highlight picker on Escape
  useEffect(() => {
    if (!picker) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePicker()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picker])

  // Scroll to top when entering immersive mode
  useEffect(() => {
    if (isImmersive) {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [isImmersive])

  // Touch gesture: swipe up > 80px to exit immersive
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (!isImmersive) return
      const deltaY = touchStartY.current - e.changedTouches[0].clientY
      if (deltaY > 80) {
        onToggleImmersive()
      }
    }
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [isImmersive, onToggleImmersive])

  // Track scroll progress — report to parent via callback
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el
      const max = scrollHeight - clientHeight
      onScrollProgress(max > 0 ? scrollTop / max : 0)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const handleResumeCTA = () => {
    onDismissResumeCTA()
    scrollRef.current?.scrollTo(0, 0)
  }

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
    pressOrigin.current = null
  }

  const openPicker = (verseNumber: number, verseText: string) => {
    const existing = highlights.find(h => h.verse === verseNumber)
    setPickerColor(existing?.color ?? 'important')
    setPickerNote(existing?.note ?? '')
    setPicker({ verse: verseNumber, verseText })
  }

  const closePicker = () => {
    setPicker(null)
    cancelLongPress()
  }

  const jumpToVerse = (verseNumber: number) => {
    const el = scrollRef.current?.querySelector(`[data-verse="${verseNumber}"]`) as HTMLElement | null
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setFocusedVerse(verseNumber)
      setTimeout(() => setFocusedVerse(v => (v === verseNumber ? null : v)), 2200)
    }
  }

  const handleSave = () => {
    if (!picker || !chapter) return
    const verseObj = chapter.verses.find(v => v.number === picker.verse)
    const h: Highlight = {
      id: `${currentSource}-${currentBookId ?? 'j'}-${chapter.number}-${picker.verse}-${Date.now()}`,
      sourceId: currentSource,
      bookId: currentBookId,
      chapter: chapter.number,
      verse: picker.verse,
      color: pickerColor,
      note: pickerNote,
      highlightText: verseObj?.text ?? '',
      createdAt: new Date().toISOString(),
    }
    onHighlight(h)
    closePicker()
  }

  const handleRemove = () => {
    if (!picker || !chapter) return
    onRemoveHighlight(currentSource, currentBookId, chapter.number, picker.verse)
    closePicker()
  }

  const getVerseShareText = () => {
    if (!picker || !chapter) return { title: '', text: '' }
    const label = currentSource === 'ckjv' ? '（CKJV）' : '（雅煞珥書）'
    const text = `「${picker.verseText}」\n${bookName} 第 ${chapter.number}章第 ${picker.verse}節${label}`
    const title = `${bookName} ${chapter.number}:${picker.verse}`
    return { title, text }
  }

  const handleCopy = () => {
    const { text } = getVerseShareText()
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    })
  }

  const handleShare = () => {
    const { title, text } = getVerseShareText()
    if (navigator.share) {
      navigator.share({ title, text })
    } else {
      handleCopy()
    }
  }

  if (!chapter) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-stone-400 dark:text-[#8E867B]">
        請從左側目錄選擇書卷與章節
      </div>
    )
  }

  const existingHighlight = picker ? highlights.find(h => h.verse === picker.verse) : null

  return (
    <main ref={scrollRef} className="flex-1 overflow-y-auto relative">
      {/* Immersive exit button */}
      {isImmersive && (
        <button
          onClick={onToggleImmersive}
          className="fixed top-4 right-4 z-50 w-9 h-9 rounded-full flex items-center justify-center bg-stone-200/60 hover:bg-stone-200/90 dark:bg-[#26231F]/70 dark:hover:bg-[#312D28] backdrop-blur-sm transition-colors active:scale-[0.95] text-stone-500 dark:text-[#D6CFC4]"
          title="退出沉浸模式（快捷鍵 F）"
          aria-label="退出沉浸模式"
        >
          <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
            <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </button>
      )}

      {/* Highlight Picker Backdrop */}
      <div
        className={`fixed inset-0 z-30 bg-black/35 backdrop-blur-[1px] transition-opacity duration-200 ${picker ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closePicker}
        aria-hidden="true"
      />

      {/* Highlight Picker Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={picker ? `標記第 ${picker.verse} 節` : '標記經文'}
        aria-hidden={!picker}
        className={`fixed bottom-0 left-0 right-0 z-40 bg-paper dark:bg-[#26231F] rounded-t-[20px] border-t border-stone-200 dark:border-[#312D28] shadow-editorial dark:shadow-editorial-dark transition-transform duration-200 ease-out ${picker ? 'translate-y-0' : 'translate-y-full'}`}
      >
        {picker && (
          <div
            className="px-5 pt-2.5 max-w-lg mx-auto"
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pb-2" aria-hidden="true">
              <div className="h-1 w-9 rounded-full bg-stone-300 dark:bg-[#474139]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-stone-500 dark:text-[#EAE4D8] tabular-nums">
                {bookName} {chapter.number}:{picker.verse}
              </span>
              <button
                onClick={closePicker}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.95]"
                aria-label="關閉"
              >
                <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                  <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {/* Verse preview */}
            <p className="font-serif text-xs text-stone-400 dark:text-[#B3ABA0] mb-4 line-clamp-2 leading-relaxed border-l-2 border-stone-200 dark:border-[#474139] pl-3">
              {picker.verseText}
            </p>

            {/* Color swatches + remove button */}
            <div className="flex items-center gap-2 mb-4">
              {(['important', 'comfort', 'question', 'prayer'] as HighlightColor[]).map(c => {
                const selected = pickerColor === c
                return (
                  <button
                    key={c}
                    onClick={() => setPickerColor(c)}
                    aria-pressed={selected}
                    aria-label={COLOR_LABEL[c]}
                    className={`flex flex-col items-center justify-center gap-1 min-w-[52px] min-h-[52px] px-2 py-1.5 rounded-xl transition-all active:scale-[0.95]
                      ${selected
                        ? 'bg-stone-100 dark:bg-[#312D28] ring-1 ring-stone-300 dark:ring-[#474139]'
                        : 'opacity-70 hover:opacity-100 hover:bg-stone-100/70 dark:hover:bg-[#1E1C19]'
                      }`}
                  >
                    <span className={`w-5 h-5 rounded-full ${COLOR_SWATCH[c]} ${selected ? 'scale-110' : ''} transition-transform`} />
                    <span className={`text-[11px] ${selected ? 'text-stone-500 dark:text-[#EAE4D8] font-medium' : 'text-stone-400 dark:text-[#8E867B]'}`}>{COLOR_LABEL[c]}</span>
                  </button>
                )
              })}
              {existingHighlight && (
                <button
                  onClick={handleRemove}
                  className="ml-auto text-xs text-[#9E3B33] hover:opacity-85 dark:text-[#E0867F] border border-[#9E3B33]/30 dark:border-[#E0867F]/35 rounded-lg px-2.5 h-9 transition-colors active:scale-[0.97]"
                >
                  移除劃線
                </button>
              )}
            </div>

            {/* Note textarea */}
            <label htmlFor="verse-highlight-note" className="block text-xs text-stone-400 dark:text-[#B3ABA0] mb-1.5">
              短記（選填）
            </label>
            <textarea
              id="verse-highlight-note"
              rows={3}
              value={pickerNote}
              onChange={e => setPickerNote(e.target.value)}
              placeholder="寫下你對這節經文的感動或疑問…"
              className="w-full rounded-xl border border-stone-200 dark:border-[#312D28] bg-stone-50 dark:bg-[#161513] text-stone-500 dark:text-[#EAE4D8] font-serif text-sm leading-6 px-3.5 py-2.5 resize-none focus:outline-none focus:border-[#3D6147] dark:focus:border-[#82B68F] placeholder-[#6E675E]/70 dark:placeholder-[#8E867B]/75"
            />

            {/* Copy / Share / Save buttons */}
            <div className="flex items-center gap-2 mt-3.5">
              <button
                onClick={handleCopy}
                className="flex-1 min-h-[40px] px-3 py-2 text-sm rounded-full border border-stone-200 dark:border-[#312D28] text-stone-500 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.97]"
              >
                {copied ? '✓ 已複製' : '複製經文'}
              </button>
              <button
                onClick={handleShare}
                className={`flex-1 min-h-[40px] px-3 py-2 text-sm rounded-full border border-stone-200 dark:border-[#312D28] text-stone-500 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors active:scale-[0.97] ${typeof navigator !== 'undefined' && !navigator.share ? 'hidden' : ''}`}
              >
                分享
              </button>
              <button
                onClick={handleSave}
                className="flex-1 min-h-[40px] px-3 py-2 text-sm rounded-full bg-[#3D6147] dark:bg-[#82B68F] text-paper dark:text-[#141D16] font-medium hover:bg-[#32523B] dark:hover:bg-[#96C7A2] transition-colors active:scale-[0.97]"
              >
                儲存
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main reading column */}
      <div className={`mx-auto px-6 pb-16 sm:pb-24 transition-all duration-300 ${isImmersive ? 'max-w-[720px] pt-16 sm:px-16' : 'max-w-[680px] pt-8 sm:pt-11 sm:px-12'}`}>
        <div ref={topRef} />

        {/* Immersive watermark */}
        {isImmersive && (
          <div className="text-center mb-10 select-none pointer-events-none">
            <span className="text-xs text-stone-400 dark:text-[#8E867B] opacity-40 tracking-[0.22em]">
              {chapterTitle}
            </span>
          </div>
        )}

        {/* Resume CTA */}
        {showResumeCTA && !isImmersive && (
          <div className="mb-7 flex items-center justify-between rounded-2xl border border-[#3D6147]/20 dark:border-[#82B68F]/25 bg-paper dark:bg-[#26231F] px-4 py-3.5">
            <div>
              <p className="text-[11px] font-medium text-[#6E675E] dark:text-[#8E867B] mb-0.5">回到上次停留</p>
              <p className="text-sm font-medium text-stone-500 dark:text-[#EAE4D8]">
                {resumeBookName} · 第 {resumeChapter} 章
              </p>
            </div>
            <button
              onClick={handleResumeCTA}
              className="ml-4 shrink-0 px-3.5 min-h-[36px] text-xs rounded-full border border-[#3D6147]/40 dark:border-[#82B68F]/40 bg-[#3D6147]/10 dark:bg-[#82B68F]/10 text-[#3D6147] dark:text-[#82B68F] hover:bg-[#3D6147]/10 dark:hover:bg-[#82B68F]/20 transition-colors active:scale-[0.97] font-medium"
            >
              繼續閱讀 →
            </button>
          </div>
        )}

        {/* Quiet Editorial Chapter Header */}
        {!isImmersive && (
          <header className="mb-8 pb-5 border-b border-stone-200/80 dark:border-[#312D28]">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-ochre dark:text-ochre-dark">
              {currentSource === 'jasher' ? '次經 · 雅煞珥書' : bookName}
            </p>
            <div className="mt-1.5 flex items-baseline justify-between gap-4">
              <h1 className="font-serif text-[1.75rem] sm:text-[1.9rem] font-medium tracking-[0.02em] text-stone-500 dark:text-[#EAE4D8]">
                第 {chapter.number} 章
              </h1>
              <span className="text-[11px] text-[#6E675E] dark:text-[#8E867B] shrink-0 tabular-nums">
                {chapter.verses.length} 節 · 約 {estimatedMinutes} 分鐘
              </span>
            </div>
          </header>
        )}

        {/* Scripture text */}
        <article
          className={`font-serif ${isImmersive ? 'text-xl leading-9' : fontSize} text-stone-500 dark:text-[#EAE4D8]`}
          style={{ letterSpacing: '0.015em', lineHeight: isImmersive ? '2.05' : lineSpacing === 'loose' ? '2.4' : '1.95' }}
        >
          {chapter.verses.map(v => {
            const hl = highlights.find(h => h.verse === v.number)
            const isFocused = focusedVerse === v.number
            return (
              <p
                key={v.number}
                data-verse={v.number}
                className={`relative py-0.5 px-1.5 -mx-1.5 rounded-md group transition-colors duration-150 hover:bg-stone-100/75 dark:hover:bg-[#26231F]/45 ${isFocused ? 'animate-verseFocus' : ''}`}
                style={{ paddingLeft: 'calc(1.45em + 0.375rem)', textIndent: '-1.45em' }}
                onPointerDown={e => {
                  pressOrigin.current = { x: e.clientX, y: e.clientY }
                  longPressTimer.current = setTimeout(() => {
                    pressOrigin.current = null
                    openPicker(v.number, v.text)
                  }, 480)
                }}
                onPointerMove={e => {
                  if (!pressOrigin.current) return
                  const dx = Math.abs(e.clientX - pressOrigin.current.x)
                  const dy = Math.abs(e.clientY - pressOrigin.current.y)
                  if (dx > 8 || dy > 8) cancelLongPress()
                }}
                onPointerUp={cancelLongPress}
                onPointerCancel={cancelLongPress}
                onPointerLeave={cancelLongPress}
              >
                {/* Margin highlight button — desktop hover/focus only, zero inline text shift */}
                <button
                  onClick={e => { e.stopPropagation(); openPicker(v.number, v.text) }}
                  className="hidden sm:inline-flex items-center justify-center absolute -left-7 top-[0.35em] w-6 h-6 rounded-md opacity-0 group-hover:opacity-45 hover:!opacity-100 focus-visible:opacity-100 transition-opacity text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-200/70 dark:hover:bg-[#312D28]"
                  style={{ textIndent: 0 }}
                  aria-label={`標記第 ${v.number} 節`}
                  title={`標記第 ${v.number} 節`}
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 2.5h8v11L8 10.8l-4 2.7v-11z" />
                  </svg>
                </button>
                <sup
                  className={`font-sans text-sage dark:text-sage-dark select-none mr-1 transition-opacity duration-150 tabular-nums ${
                    verseNumStyle === 'hide' ? 'opacity-0'
                    : verseNumStyle === 'fade' ? 'opacity-25 group-hover:opacity-55'
                    : 'opacity-55 group-hover:opacity-85'
                  }`}
                  style={{ fontSize: '0.58em', fontWeight: 500, verticalAlign: 'super' }}
                >
                  {v.number}
                </sup>
                {hl && (
                  <span className={`mr-0.5 ${COLOR_DOT[hl.color]}`} title={hl.note || COLOR_LABEL[hl.color]}>•</span>
                )}
                <span className={hl ? `rounded px-0.5 -mx-0.5 ${COLOR_BG[hl.color]}` : ''}>
                  {v.text}
                </span>
              </p>
            )
          })}
        </article>

        {/* Chapter-end reflection & margin highlights */}
        {!isImmersive && (
          <ChapterEndReflection
            highlights={highlights}
            currentSource={currentSource}
            currentBookId={currentBookId}
            currentChapter={chapter.number}
            onJumpToVerse={jumpToVerse}
            onEditHighlight={openPicker}
          />
        )}

        {/* Quiet completion action + desktop chapter navigation (Peak-End: after reflection) */}
        {!isImmersive && (
          <footer className="mt-10 pt-6 border-t border-stone-200/80 dark:border-[#312D28] space-y-6">
            {/* Quiet completion link — available on BOTH mobile and desktop */}
            <div className="flex items-center justify-center">
              {isCompleted ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#3D6147] dark:text-[#82B68F] py-1.5">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                  <span>已記錄這次閱讀</span>
                </span>
              ) : (
                <button
                  onClick={onMarkComplete}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs text-stone-400 dark:text-[#8E867B] hover:text-[#3D6147] dark:hover:text-[#82B68F] hover:bg-stone-100/80 dark:hover:bg-[#26231F] transition-colors active:scale-[0.97]"
                >
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="8" cy="8" r="5.5" />
                    <path d="M5.5 8.2l1.7 1.7 3.3-3.5" />
                  </svg>
                  <span>記錄這次閱讀</span>
                </button>
              )}
            </div>

            {/* Desktop chapter navigation */}
            <div className="hidden sm:flex justify-between items-center gap-4">
              <button
                onClick={onPrevChapter}
                disabled={!hasPrev}
                className={`flex items-center gap-2 px-4 min-h-[40px] rounded-lg text-sm transition-all
                  ${hasPrev
                    ? 'text-stone-500 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] border border-stone-200 dark:border-[#312D28] active:scale-[0.97]'
                    : 'text-[#6E675E] dark:text-[#474139] cursor-not-allowed'
                  }`}
              >
                <span aria-hidden="true">←</span>
                <span>上一章</span>
              </button>

              <span className="text-xs text-[#6E675E] dark:text-[#8E867B] select-none">
                {bookName} · 第 {chapter.number} 章
              </span>

              <button
                onClick={onNextChapter}
                disabled={!hasNext}
                className={`flex items-center gap-2 px-4 min-h-[40px] rounded-lg text-sm transition-all
                  ${hasNext
                    ? 'text-stone-500 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] border border-stone-200 dark:border-[#312D28] active:scale-[0.97]'
                    : 'text-[#6E675E] dark:text-[#474139] cursor-not-allowed'
                  }`}
              >
                <span>下一章</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </footer>
        )}
      </div>
    </main>
  )
}
