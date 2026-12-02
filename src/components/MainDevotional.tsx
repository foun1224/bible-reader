import { useEffect, useRef, useState } from 'react'
import type { BibleData, Book, Chapter } from '../types'
import { findCitations } from '../lib/scriptureRef'

interface SuppItem {
  title: string
  excerpt: string
  url?: string
}

interface DevotionalDay {
  ref: string
  title: string
  verseText: string
  meditation: string[]
  responses: string[]
  hints: string[]
  hintImages?: string[]
  prayer: string
  relatedVerse?: string
  lights?: SuppItem[]
  hymn?: { title: string; description: string }
  messages?: SuppItem[]
  testimonies?: SuppItem[]
}

type DevotionalPlan = Record<string, DevotionalDay>

type DevHighlightColor = 'important' | 'comfort' | 'question' | 'prayer'

interface DevotionalHighlight {
  mmdd: string
  verseRef: string
  color: DevHighlightColor
  verseText: string
}

const DEV_COLOR_BG: Record<DevHighlightColor, string> = {
  important: 'bg-[#F3E5C3] dark:bg-[#3B311E]',
  comfort:   'bg-[#DCEAD9] dark:bg-[#223326]',
  question:  'bg-[#DCE7F0] dark:bg-[#202F3B]',
  prayer:    'bg-[#F2DFE0] dark:bg-[#3A2629]',
}

const DEV_COLOR_DOT: Record<DevHighlightColor, string> = {
  important: 'bg-[#DFBE72] dark:bg-[#D8A955]',
  comfort:   'bg-[#84B390] dark:bg-[#82B68F]',
  question:  'bg-[#84AAC8] dark:bg-[#82B3D6]',
  prayer:    'bg-[#CE9298] dark:bg-[#D88D96]',
}

const DEV_COLOR_LABEL: Record<DevHighlightColor, string> = {
  important: '重要',
  comfort:   '安慰',
  question:  '疑問',
  prayer:    '禱告',
}

const HL_COLORS: DevHighlightColor[] = ['important', 'comfort', 'question', 'prayer']

const HL_STORE_KEY = 'devotional-highlights'

function loadHighlights(): DevotionalHighlight[] {
  try {
    const raw = localStorage.getItem(HL_STORE_KEY)
    return raw ? (JSON.parse(raw) as DevotionalHighlight[]) : []
  } catch {
    return []
  }
}

function saveHighlights(hs: DevotionalHighlight[]) {
  try { localStorage.setItem(HL_STORE_KEY, JSON.stringify(hs)) } catch { /* ignore */ }
}

function todayMMDD(): string {
  const d = new Date()
  return `${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

function shiftMMDD(mmdd: string, delta: number): string {
  const m = parseInt(mmdd.slice(0, 2), 10)
  const d = parseInt(mmdd.slice(2, 4), 10)
  const date = new Date(2024, m - 1, d)
  date.setDate(date.getDate() + delta)
  return `${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
}

function parseChapterFromRef(ref: string): number {
  const match = ref.match(/(\d+)\s*[:.：]/)
  return match ? parseInt(match[1], 10) : 1
}

function findBookByRef(ref: string, books: Book[]): Book | null {
  const sorted = [...books].sort((a, b) => b.name.length - a.name.length)
  for (const book of sorted) if (ref.includes(book.name)) return book
  return null
}

interface ParsedVersePart {
  num: string
  text: string
  book?: string
  reference?: string
}

// Split a single-book passage into verse parts. Prefix text is preserved as an unnumbered part.
function parseVerseSequence(raw: string): ParsedVersePart[] {
  const parts = raw.split(/(?<!\d)(\d+(?::\d+)?)\s+(?=[一-鿿（【])/)
  const result: ParsedVersePart[] = []
  const prefix = parts[0]?.trim()
  if (prefix) result.push({ num: '', text: prefix })
  for (let i = 1; i < parts.length; i += 2) {
    result.push({ num: parts[i], text: parts[i + 1]?.trim() ?? '' })
  }
  return result.length > 0 ? result : [{ num: '', text: raw }]
}

// Book labels in Gospel harmonies must be separated before verse splitting;
// otherwise the next book name becomes the previous verse's trailing text.
function parseVerseText(raw: string, books: Book[] = []): ParsedVersePart[] {
  const names = [...books]
    .sort((a, b) => b.name.length - a.name.length)
    .map(book => book.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (names.length === 0) return parseVerseSequence(raw)

  const bookPattern = new RegExp(`(${names.join('|')})(?=\\s*\\d+\\s*[:：])`, 'g')
  const markers = [...raw.matchAll(bookPattern)]
  if (markers.length === 0) return parseVerseSequence(raw)

  const result: ParsedVersePart[] = []
  const prefix = raw.slice(0, markers[0].index).trim()
  if (prefix) result.push(...parseVerseSequence(prefix))

  markers.forEach((marker, index) => {
    const book = marker[1]
    const contentStart = (marker.index ?? 0) + marker[0].length
    const contentEnd = markers[index + 1]?.index ?? raw.length
    result.push({ book, num: '', text: '' })
    result.push(...parseVerseSequence(raw.slice(contentStart, contentEnd).trim()))
  })

  return result
}

// Related passages store each reference after its text, for example
// "15 ... 24 ...（約翰福音14:15, 23-24）". Move that citation ahead of
// the passage so it cannot be mistaken for verse text or the next book.
// Citation shapes are defined once in lib/scriptureRef.ts.
function parseRelatedVerseText(raw: string, books: Book[] = []): ParsedVersePart[] {
  const citations = findCitations(raw, books.map(b => b.name))
  if (citations.length === 0) return parseVerseText(raw, books)

  const result: ParsedVersePart[] = []
  let passageStart = 0
  for (const citation of citations) {
    const passage = raw.slice(passageStart, citation.index).trim()
    result.push({
      book: citation.book,
      reference: citation.reference,
      num: '',
      text: '',
    })
    if (passage) result.push(...parseVerseSequence(passage))
    passageStart = citation.index + citation.length
  }

  const trailing = raw.slice(passageStart).trim()
  if (trailing) result.push(...parseVerseText(trailing, books))
  return result
}

function SuppLink({ item, tag }: { item: { title: string; excerpt: string; url?: string }; tag: string }) {
  const inner = (
    <div className="flex gap-2 items-start">
      <span className="shrink-0 mt-0.5 text-[10px] font-semibold tracking-wide text-[#6E675E] dark:text-[#8E867B] uppercase pt-0.5">{tag}</span>
      <div>
        <span className="text-sm text-stone-500 dark:text-[#B3ABA0]">{item.title}</span>
        {item.excerpt && (
          <p className="text-xs leading-6 text-stone-400 dark:text-[#8E867B] line-clamp-2">{item.excerpt}</p>
        )}
      </div>
    </div>
  )
  return item.url
    ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="block hover:opacity-70 transition-opacity">{inner}</a>
    : <div>{inner}</div>
}

function Section({ title, children, muted = false }: {
  title: string
  children: React.ReactNode
  muted?: boolean
}) {
  return (
    <section className="border-t border-stone-200/70 dark:border-[#312D28] pt-5">
      <h3 className="mb-3 text-xs font-semibold tracking-[0.18em] text-stone-400 dark:text-[#B3ABA0] uppercase">{title}</h3>
      <div className={muted ? 'text-stone-500 dark:text-[#B3ABA0]' : 'text-stone-600 dark:text-[#D6CFC4]'}>
        {children}
      </div>
    </section>
  )
}

const DEVOTIONAL_NOTE_KEY = (mmdd: string) => `devotional-note-${mmdd}`

function DevotionalReflection({ mmdd }: { mmdd: string }) {
  const [savedContent, setSavedContent] = useState(() => {
    try { return localStorage.getItem(DEVOTIONAL_NOTE_KEY(mmdd)) ?? '' } catch { return '' }
  })
  const [draft, setDraft] = useState(savedContent)
  const [saved, setSaved] = useState(false)
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let loaded = ''
    try { loaded = localStorage.getItem(DEVOTIONAL_NOTE_KEY(mmdd)) ?? '' } catch { loaded = '' }
    setSavedContent(loaded)
    setDraft(loaded)
    setSaved(false)
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    }
  }, [mmdd])

  const isDirty = draft !== savedContent

  function save() {
    const trimmed = draft.trim()
    try {
      if (trimmed) localStorage.setItem(DEVOTIONAL_NOTE_KEY(mmdd), draft)
      else localStorage.removeItem(DEVOTIONAL_NOTE_KEY(mmdd))
    } catch { /* ignore */ }
    setSavedContent(trimmed ? draft : '')
    if (!trimmed) setDraft('')
    setSaved(true)
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    savedTimerRef.current = setTimeout(() => setSaved(false), 1800)
  }

  return (
    <Section title="默想筆記">
      <textarea
        value={draft}
        onChange={e => { setDraft(e.target.value); setSaved(false) }}
        onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); save() } }}
        placeholder="記錄今天的感動、領受、或禱告…"
        rows={4}
        className="w-full resize-y rounded-xl border border-stone-200/70 dark:border-[#312D28]/80 bg-stone-100/45 dark:bg-[#1E1C19]/55 px-4 py-3.5 text-sm leading-7 text-stone-500 dark:text-[#EAE4D8] placeholder:text-[#6E675E] dark:placeholder:text-[#8E867B] focus:outline-none focus:bg-stone-50 dark:focus:bg-[#161513] focus:border-[#3D6147]/60 dark:focus:border-[#82B68F]/60 transition-colors"
      />
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <span className="hidden sm:inline text-[11px] text-[#6E675E] dark:text-[#8E867B]">
          ⌘ / Ctrl + Enter 儲存
        </span>
        <button
          onClick={save}
          disabled={!isDirty && !saved}
          className={`ml-auto rounded-lg px-3.5 py-1.5 min-h-[36px] text-xs font-medium transition-all active:scale-[0.97] ${
            saved
              ? 'text-[#3D6147] dark:text-[#82B68F] bg-[#3D6147]/10 dark:bg-[#82B68F]/10'
              : isDirty
              ? 'border border-[#3D6147]/50 dark:border-[#82B68F]/50 text-[#3D6147] dark:text-[#82B68F] hover:bg-[#3D6147]/10 dark:hover:bg-[#82B68F]/10'
              : 'text-[#6E675E] dark:text-[#8E867B] cursor-default'
          }`}
        >
          {saved ? '✓ 已儲存' : '儲存筆記'}
        </button>
      </div>
    </Section>
  )
}

export default function MainDevotional({ ckjv, onNavigate, fontSize, verseNumStyle, lineSpacing }: {
  ckjv: BibleData | null
  onNavigate: (book: Book, chapter: Chapter) => void
  fontSize: string
  verseNumStyle: 'show' | 'fade' | 'hide'
  lineSpacing: 'comfortable' | 'loose'
}) {
  const [plan, setPlan] = useState<DevotionalPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [mmdd, setMmdd] = useState(todayMMDD)
  const todayKey = todayMMDD()

  const [highlights, setHighlights] = useState<DevotionalHighlight[]>(loadHighlights)
  const [picker, setPicker] = useState<{ verseRef: string; text: string } | null>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pressOrigin = useRef<{ x: number; y: number } | null>(null)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (plan) return
    setLoading(true)
    setError(false)
    fetch(`${import.meta.env.BASE_URL}devotional-plan.json`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: DevotionalPlan) => { setPlan(data); setLoading(false) })
      .catch(() => { setError(true); setLoading(false) })
  }, [plan])

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [mmdd])

  useEffect(() => {
    if (!picker) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPicker(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picker])

  const day = plan?.[mmdd]

  const todayHighlights = highlights.filter(h => h.mmdd === mmdd)

  function getVerseHL(verseRef: string): DevHighlightColor | null {
    return highlights.find(h => h.mmdd === mmdd && h.verseRef === verseRef)?.color ?? null
  }

  function startLongPress(verseRef: string, text: string, x: number, y: number) {
    if (longPressTimer.current) clearTimeout(longPressTimer.current)
    pressOrigin.current = { x, y }
    longPressTimer.current = setTimeout(() => {
      pressOrigin.current = null
      setPicker({ verseRef, text })
    }, 480)
  }

  function cancelLongPress() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
    pressOrigin.current = null
  }

  function applyHighlight(color: DevHighlightColor) {
    if (!picker) return
    const newHL: DevotionalHighlight = { mmdd, verseRef: picker.verseRef, color, verseText: picker.text }
    const updated = [
      ...highlights.filter(h => !(h.mmdd === mmdd && h.verseRef === picker.verseRef)),
      newHL,
    ]
    setHighlights(updated)
    saveHighlights(updated)
    setPicker(null)
  }

  function removeHighlight(verseRef: string) {
    const updated = highlights.filter(h => !(h.mmdd === mmdd && h.verseRef === verseRef))
    setHighlights(updated)
    saveHighlights(updated)
  }

  function handleNavigate() {
    if (!day || !ckjv) return
    const book = findBookByRef(day.ref, ckjv.books)
    if (!book) return
    const chapter = book.chapters.find(c => c.number === parseChapterFromRef(day.ref))
    if (!chapter) return
    onNavigate(book, chapter)
  }

  return (
    <>
      <main ref={mainRef} className="flex-1 min-h-0 overflow-y-auto px-5 pb-16 pt-8 sm:px-8 sm:pb-16">
        <div className="mx-auto w-full max-w-[680px]">
          <div className="mb-8 flex items-center justify-between gap-3">
            <button
              onClick={() => setMmdd(shiftMMDD(mmdd, -1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] transition-colors active:scale-[0.95]"
              aria-label="前一天"
            >
              ←
            </button>
            <div className="flex flex-col items-center text-center">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-ochre dark:text-ochre-dark uppercase">每日靈修</p>
              <div className="mt-1 flex items-center justify-center gap-2">
                <p className="text-sm font-medium text-stone-500 dark:text-[#EAE4D8] tabular-nums">
                  {parseInt(mmdd.slice(0, 2), 10)} 月 {parseInt(mmdd.slice(2, 4), 10)} 日
                </p>
                {mmdd === todayKey ? (
                  <span className="rounded-full bg-[#3D6147]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#3D6147] dark:bg-[#82B68F]/15 dark:text-[#82B68F]">
                    今天
                  </span>
                ) : (
                  <button
                    onClick={() => setMmdd(todayKey)}
                    className="rounded-full border border-[#3D6147]/30 dark:border-[#82B68F]/35 px-2.5 py-0.5 text-[11px] font-medium text-[#3D6147] dark:text-[#82B68F] hover:bg-[#3D6147]/10 dark:hover:bg-[#82B68F]/15 transition-colors active:scale-[0.96]"
                  >
                    回到今天
                  </button>
                )}
              </div>
            </div>
            <button
              onClick={() => setMmdd(shiftMMDD(mmdd, 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-100 dark:hover:bg-[#26231F] transition-colors active:scale-[0.95]"
              aria-label="後一天"
            >
              →
            </button>
          </div>

          {loading && (
            <div className="flex h-40 items-center justify-center text-sm text-stone-400 dark:text-[#8E867B]">
              <div className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-stone-200 border-t-[#3D6147] dark:border-[#312D28] dark:border-t-[#82B68F]" />
              載入靈修內容…
            </div>
          )}

          {error && (
            <p className="py-16 text-center text-sm text-stone-400 dark:text-[#8E867B]">無法載入靈修資料</p>
          )}

          {plan && !day && (
            <p className="py-16 text-center text-sm text-stone-400 dark:text-[#8E867B]">此日期暫無資料</p>
          )}

          {day && (
            <article key={mmdd} className="space-y-8">
              <header className="space-y-4">
                <p className="text-xs font-medium tracking-[0.16em] text-ochre dark:text-ochre-dark">{day.title}</p>
                <div>
                  <h1 className="font-serif text-[1.65rem] font-medium leading-snug text-stone-500 dark:text-[#EAE4D8] sm:text-[1.85rem]">{day.ref}</h1>
                  {day.verseText && (
                    <div className="mt-4 rounded-2xl border border-stone-200/80 dark:border-[#312D28] border-l-[3px] border-l-[#3D6147] dark:border-l-[#82B68F] bg-paper dark:bg-[#26231F] px-5 py-4 space-y-1">
                      {parseVerseText(day.verseText, ckjv?.books ?? []).map(({ num, text, book }, i) => {
                        if (book) {
                          return (
                            <h2
                              key={`${book}-${i}`}
                              className="pb-1 pt-5 text-sm font-semibold tracking-[0.08em] text-[#3D6147] first:pt-1 dark:text-[#96C7A2]"
                            >
                              {book}
                            </h2>
                          )
                        }
                        const hl = getVerseHL(num)
                        return (
                          <p
                            key={i}
                            onPointerDown={e => startLongPress(num, text, e.clientX, e.clientY)}
                            onPointerMove={e => {
                              if (!pressOrigin.current) return
                              if (Math.abs(e.clientX - pressOrigin.current.x) > 8 || Math.abs(e.clientY - pressOrigin.current.y) > 8) {
                                cancelLongPress()
                              }
                            }}
                            onPointerUp={cancelLongPress}
                            onPointerCancel={cancelLongPress}
                            onPointerLeave={cancelLongPress}
                            className={`font-serif ${fontSize} text-stone-500 dark:text-[#EAE4D8] select-none cursor-default rounded-md px-1.5 -mx-1.5 transition-colors hover:bg-stone-100/70 dark:hover:bg-[#1E1C19]/60 ${hl ? DEV_COLOR_BG[hl] : ''}`}
                            style={{ letterSpacing: '0.015em', lineHeight: lineSpacing === 'loose' ? '2.4' : '1.95' }}
                          >
                            {num && (
                              <sup
                                className={`font-sans text-[#3D6147] dark:text-[#82B68F] select-none mr-1 transition-opacity duration-150 tabular-nums ${
                                  verseNumStyle === 'hide' ? 'opacity-0'
                                  : verseNumStyle === 'fade' ? 'opacity-25'
                                  : 'opacity-55'
                                }`}
                                style={{ fontSize: '0.58em', fontWeight: 500 }}
                              >
                                {num}
                              </sup>
                            )}
                            {text}
                          </p>
                        )
                      })}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {ckjv && (
                    <button
                      onClick={handleNavigate}
                      className="inline-flex items-center min-h-[40px] rounded-full bg-[#3D6147] px-5 py-2 text-xs font-medium text-paper transition-all active:scale-[0.97] hover:bg-[#32523B] dark:bg-[#82B68F] dark:text-[#141D16] dark:hover:bg-[#96C7A2]"
                    >
                      閱讀原文 →
                    </button>
                  )}
                  <a
                    href={`https://letsfollowjesus.org/main/daily/${mmdd}.html`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[40px] rounded-full border border-stone-200 px-4 py-2 text-xs text-stone-400 transition-all active:scale-[0.97] hover:bg-stone-100 dark:border-[#312D28] dark:text-[#B3ABA0] dark:hover:bg-[#26231F]"
                  >
                    完整靈修 ↗
                  </a>
                </div>
              </header>

              {day.relatedVerse && (
                <Section title="相關經文" muted>
                  <div className="border-l border-stone-200 dark:border-[#312D28] pl-4 space-y-1">
                    {parseRelatedVerseText(day.relatedVerse, ckjv?.books ?? []).map(({ num, text, book, reference }, i) => book ? (
                      <h3 key={`${book}-${i}`} className="pb-1 pt-4 text-xs font-semibold tracking-[0.08em] text-[#3D6147] first:pt-0 dark:text-[#96C7A2]">
                        {book}<span className="ml-1.5 font-normal tracking-normal text-stone-400 dark:text-[#8E867B]">{reference}</span>
                      </h3>
                    ) : (
                      <p key={`${num}-${i}`} className="font-serif text-[15px] leading-[1.85] text-stone-500 dark:text-[#B3ABA0]">
                        {num && (
                          <sup
                            className={`font-sans text-[#3D6147] dark:text-[#82B68F] select-none mr-0.5 transition-opacity duration-150 tabular-nums ${
                              verseNumStyle === 'hide' ? 'opacity-0'
                              : verseNumStyle === 'fade' ? 'opacity-20'
                              : 'opacity-60'
                            }`}
                            style={{ fontSize: '9px', fontWeight: 400 }}
                          >
                            {num}
                          </sup>
                        )}
                        {text}
                      </p>
                    ))}
                  </div>
                </Section>
              )}

              {day.meditation.length > 0 && (
                <Section title="觀察默想">
                  <ol className="space-y-3">
                    {day.meditation.map((q, i) => (
                      <li key={i} className="flex gap-3 font-serif text-[15px] leading-[1.85] sm:text-base">
                        <span className="font-sans mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D6147]/10 text-xs font-semibold tabular-nums text-[#3D6147] dark:bg-[#82B68F]/15 dark:text-[#82B68F]">{i + 1}</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {day.responses.length > 0 && (
                <Section title="靈修回應">
                  <ol className="space-y-3">
                    {day.responses.map((q, i) => (
                      <li key={i} className="flex gap-3 font-serif text-[15px] leading-[1.85] sm:text-base">
                        <span className="font-sans mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8C5A2B]/10 text-xs font-semibold tabular-nums text-ochre dark:bg-[#D6A16B]/15 dark:text-ochre-dark">{i + 1}</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {day.hints.length > 0 && (
                <Section title="經文亮光" muted>
                  {day.hintImages && day.hintImages.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-3">
                      {day.hintImages.map(src => (
                        <img
                          key={src}
                          src={src}
                          alt="經文亮光插圖"
                          loading="lazy"
                          className="max-h-72 w-auto max-w-full rounded-xl border border-stone-200 bg-paper p-1 dark:border-[#312D28] dark:bg-[#26231F]"
                        />
                      ))}
                    </div>
                  )}
                  <div className="space-y-3 font-serif text-[15px] leading-[1.9] sm:text-base">
                    {day.hints.map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                </Section>
              )}

              {day.prayer && (
                <Section title="禱告文">
                  <p className="rounded-2xl border border-stone-200 dark:border-[#312D28] bg-stone-100/80 dark:bg-[#1E1C19] px-5 py-5 font-serif text-base leading-[1.9] text-stone-500 dark:text-[#EAE4D8]">
                    {day.prayer}
                  </p>
                </Section>
              )}

              {day.hymn && (
                <Section title="詩歌欣賞" muted>
                  <p className="text-sm leading-7 text-stone-500 dark:text-[#B3ABA0]">
                    {day.hymn.title}
                  </p>
                  {day.hymn.description && (
                    <p className="mt-1 text-sm leading-7 text-stone-400 dark:text-[#8E867B]">
                      {day.hymn.description}
                    </p>
                  )}
                </Section>
              )}

              {(day.lights?.length || day.messages?.length || day.testimonies?.length) ? (
                <Section title="延伸閱讀" muted>
                  <div className="space-y-2">
                    {day.lights?.map((item, i) => (
                      <SuppLink key={'l'+i} item={item} tag="亮光" />
                    ))}
                    {day.messages?.map((item, i) => (
                      <SuppLink key={'m'+i} item={item} tag="信息" />
                    ))}
                    {day.testimonies?.map((item, i) => (
                      <SuppLink key={'t'+i} item={item} tag="見證" />
                    ))}
                  </div>
                </Section>
              ) : null}

              {todayHighlights.length > 0 && (
                <Section title="本日劃線">
                  <div className="space-y-3">
                    {todayHighlights.map(h => (
                      <div key={h.verseRef} className="flex items-start gap-2">
                        <span className={`mt-1.5 shrink-0 w-2.5 h-2.5 rounded-full ${DEV_COLOR_DOT[h.color]}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-stone-400 dark:text-[#8E867B] mb-0.5">{h.verseRef} 節・{DEV_COLOR_LABEL[h.color]}</p>
                          <p className="text-sm leading-6 text-stone-600 dark:text-[#D6CFC4] line-clamp-2">{h.verseText}</p>
                        </div>
                        <button
                          onClick={() => removeHighlight(h.verseRef)}
                          aria-label="移除劃線"
                          className="shrink-0 mt-1 text-[#6E675E] dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0] transition-colors text-xs leading-none"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              <DevotionalReflection mmdd={mmdd} />

              <footer className="pt-2 text-center">
                <a
                  href="https://letsfollowjesus.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-[#6E675E] transition-colors hover:text-stone-400 dark:text-[#8E867B] dark:hover:text-[#B3ABA0]"
                >
                  內容來源：跟隨耶穌 letsfollowjesus.org
                </a>
              </footer>
            </article>
          )}
        </div>
      </main>

      {/* Long-press highlight color picker */}
      {picker && (
        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px]"
          onPointerDown={() => setPicker(null)}
          role="dialog"
          aria-modal="true"
          aria-label="標記靈修經文"
        >
          <div
            className="fixed bottom-0 left-0 right-0 rounded-t-2xl bg-stone-50 dark:bg-[#26231F] border-t border-stone-200 dark:border-[#312D28] px-6 pt-2.5 shadow-2xl animate-sheetUp"
            style={{ paddingBottom: 'calc(1.75rem + env(safe-area-inset-bottom))' }}
            onPointerDown={e => e.stopPropagation()}
          >
            <div className="mx-auto max-w-md">
              <div className="flex justify-center pb-3" aria-hidden="true">
                <div className="h-1 w-9 rounded-full bg-stone-200 dark:bg-[#474139]" />
              </div>
              <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-[#6E675E] dark:text-[#8E867B] uppercase text-center">標記經文</p>
              <p className="mb-5 text-xs text-stone-500 dark:text-[#B3ABA0] text-center line-clamp-2 leading-relaxed">{picker.text}</p>
              <div className="flex justify-center gap-6">
                {HL_COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => applyHighlight(color)}
                    className="flex flex-col items-center gap-2 group active:scale-[0.95] transition-transform"
                  >
                    <span className={`w-10 h-10 rounded-full ${DEV_COLOR_DOT[color]} group-hover:scale-105 transition-transform`} />
                    <span className="text-xs text-stone-500 dark:text-[#B3ABA0]">{DEV_COLOR_LABEL[color]}</span>
                  </button>
                ))}
              </div>
              {getVerseHL(picker.verseRef) && (
                <div className="mt-5 flex justify-center">
                  <button
                    onClick={() => { removeHighlight(picker.verseRef); setPicker(null) }}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    移除劃線
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
