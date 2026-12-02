import { useState, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { BOOK_COURSES } from '../lib/bookCourses'
import type {
  BibleData, JasherData, Book, Chapter, CompletionRecord,
} from '../types'

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  ckjv: BibleData | null
  jasher: JasherData | null
  source: 'ckjv' | 'jasher'
  activeBook: Book | null
  activeChapter: Chapter | null
  onSelectCkjvChapter: (book: Book, chapter: Chapter) => void
  onSelectJasherChapter: (chapter: Chapter) => void
  isOpen: boolean
  onClose: () => void
  completions: CompletionRecord[]
  currentChapterLabel: string
  onSelectBookBackground: (bookName: string) => void
  onSelectBookCourses: (bookName: string) => void
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Sidebar({
  ckjv, jasher, source, activeBook, activeChapter,
  onSelectCkjvChapter, onSelectJasherChapter,
  isOpen, onClose, completions,
  currentChapterLabel,
  onSelectBookBackground,
  onSelectBookCourses,
}: Props) {

  const [expandedBook, setExpandedBook] = useState<number | string | null>(activeBook?.id ?? null)
  const [showJasher, setShowJasher] = useState(source === 'jasher')
  const [oldExpanded, setOldExpanded] = useState(true)
  const [newExpanded, setNewExpanded] = useState(true)

  useEffect(() => {
    if (activeBook?.id != null) setExpandedBook(activeBook.id)
  }, [activeBook?.id])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const oldTestament = ckjv?.books.filter(b => b.testament === '舊約') ?? []
  const newTestament = ckjv?.books.filter(b => b.testament === '新約') ?? []

  const isCkjvCompleted = (book: Book, chNum: number) =>
    completions.some(r => r.sourceId === 'ckjv' && r.bookId === (book.id as number) && r.chapter === chNum)
  const getCkjvCompletedCount = (book: Book) =>
    completions.filter(r => r.sourceId === 'ckjv' && r.bookId === (book.id as number)).length
  const isJasherCompleted = (chNum: number) =>
    completions.some(r => r.sourceId === 'jasher' && r.chapter === chNum)

  const sidebarContent = (
    <div className="flex-1 min-h-0 overflow-hidden">
      <ScriptureContent
        ckjv={ckjv}
        oldTestament={oldTestament}
        newTestament={newTestament}
        oldExpanded={oldExpanded}
        setOldExpanded={setOldExpanded}
        newExpanded={newExpanded}
        setNewExpanded={setNewExpanded}
        jasher={jasher}
        source={source}
        activeBook={activeBook}
        activeChapter={activeChapter}
        showJasher={showJasher}
        setShowJasher={setShowJasher}
        expandedBook={expandedBook}
        setExpandedBook={setExpandedBook}
        isCkjvCompleted={isCkjvCompleted}
        getCkjvCompletedCount={getCkjvCompletedCount}
        isJasherCompleted={isJasherCompleted}
        onSelectCkjvChapter={onSelectCkjvChapter}
        onSelectJasherChapter={onSelectJasherChapter}
        onClose={onClose}
        currentChapterLabel={currentChapterLabel}
        onSelectBookBackground={onSelectBookBackground}
        onSelectBookCourses={onSelectBookCourses}
      />
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside aria-label="書卷目錄" className="hidden sm:flex w-72 shrink-0 flex-col border-r border-stone-200/80 dark:border-[#312D28] bg-stone-100/80 dark:bg-[#1E1C19] overflow-hidden">
        <div className="shrink-0 border-b border-stone-200/80 dark:border-[#312D28] px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400 dark:text-[#B3ABA0]">你的人生</p>
            <p className="text-[10px] italic text-[#6E675E] dark:text-[#8E867B]">Your Life</p>
          </div>
        </div>
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="書卷目錄"
        aria-hidden={!isOpen}
        className={`sm:hidden fixed top-0 left-0 z-30 h-dvh w-[85vw] max-w-xs flex flex-col
          border-r border-stone-200 dark:border-[#312D28] bg-stone-100 dark:bg-[#1E1C19] shadow-2xl
          transition-transform duration-200 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200/80 dark:border-[#312D28] shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400 dark:text-[#B3ABA0]">你的人生</p>
            <p className="mt-0.5 text-base font-medium text-stone-500 dark:text-[#EAE4D8]">目錄</p>
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-200 dark:hover:bg-[#312D28] transition-colors active:scale-[0.95]"
            aria-label="關閉目錄"
          >
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        {sidebarContent}
      </aside>
    </>
  )
}

// ── 經文 tab ──────────────────────────────────────────────────────────────────
interface ScriptureProps {
  ckjv: BibleData | null
  oldTestament: Book[]
  newTestament: Book[]
  oldExpanded: boolean
  setOldExpanded: (v: boolean) => void
  newExpanded: boolean
  setNewExpanded: (v: boolean) => void
  jasher: JasherData | null
  source: 'ckjv' | 'jasher'
  activeBook: Book | null
  activeChapter: Chapter | null
  showJasher: boolean
  setShowJasher: (v: boolean) => void
  expandedBook: number | string | null
  setExpandedBook: (v: number | string | null) => void
  isCkjvCompleted: (book: Book, chNum: number) => boolean
  getCkjvCompletedCount: (book: Book) => number
  isJasherCompleted: (chNum: number) => boolean
  onSelectCkjvChapter: (book: Book, chapter: Chapter) => void
  onSelectJasherChapter: (chapter: Chapter) => void
  onClose: () => void
  currentChapterLabel: string
  onSelectBookBackground: (bookName: string) => void
  onSelectBookCourses: (bookName: string) => void
}

function ScriptureContent({
  ckjv,
  oldTestament, newTestament,
  oldExpanded, setOldExpanded,
  newExpanded, setNewExpanded,
  jasher, source, activeBook, activeChapter,
  showJasher, setShowJasher, expandedBook, setExpandedBook,
  isCkjvCompleted, getCkjvCompletedCount, isJasherCompleted,
  onSelectCkjvChapter, onSelectJasherChapter,
  onClose,
  currentChapterLabel,
  onSelectBookBackground,
  onSelectBookCourses,
}: ScriptureProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const q = searchQuery.trim().toLowerCase()
  const filteredOld = q ? oldTestament.filter(b => b.name.toLowerCase().includes(q)) : oldTestament
  const filteredNew = q ? newTestament.filter(b => b.name.toLowerCase().includes(q)) : newTestament
  const jasherMatches = Boolean(jasher && (!q || '雅煞珥書'.includes(q) || '次經'.includes(q)))
  const allFiltered = [...filteredOld, ...filteredNew]

  useEffect(() => {
    if (q && allFiltered.length === 1) setExpandedBook(allFiltered[0].id)
  }, [q, allFiltered.length])

  useEffect(() => {
    if (!expandedBook || !scrollRef.current) return
    const el = scrollRef.current.querySelector(`[data-book-id="${expandedBook}"]`)
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [expandedBook])


  const BOOK_CATEGORY: Record<string, string> = {
    // 摩西五經
    '創世記': '摩西五經', '出埃及記': '摩西五經', '利未記': '摩西五經',
    '民數記': '摩西五經', '申命記': '摩西五經',
    // 歷史書 (OT)
    '約書亞記': '歷史書', '士師記': '歷史書', '路得記': '歷史書',
    '撒母耳記上': '歷史書', '撒母耳記下': '歷史書',
    '列王紀上': '歷史書', '列王紀下': '歷史書',
    '歷代志上': '歷史書', '歷代志下': '歷史書',
    '以斯拉記': '歷史書', '尼希米記': '歷史書', '以斯帖記': '歷史書',
    // 詩歌書
    '約伯記': '詩歌書', '詩篇': '詩歌書', '箴言': '詩歌書',
    '傳道書': '詩歌書', '雅歌': '詩歌書',
    // 大先知書
    '以賽亞書': '大先知書', '耶利米書': '大先知書', '耶利米哀歌': '大先知書',
    '以西結書': '大先知書', '但以理書': '大先知書',
    // 小先知書
    '何西阿書': '小先知書', '約珥書': '小先知書', '阿摩司書': '小先知書',
    '俄巴底亞書': '小先知書', '約拿書': '小先知書', '彌迦書': '小先知書',
    '那鴻書': '小先知書', '哈巴谷書': '小先知書', '西番雅書': '小先知書',
    '哈該書': '小先知書', '撒迦利亞書': '小先知書', '瑪拉基書': '小先知書',
    // 福音書
    '馬太福音': '福音書', '馬可福音': '福音書', '路加福音': '福音書', '約翰福音': '福音書',
    // 歷史書 (NT)
    '使徒行傳': '歷史書',
    // 保羅書信
    '羅馬書': '保羅書信', '哥林多前書': '保羅書信', '哥林多後書': '保羅書信',
    '加拉太書': '保羅書信', '以弗所書': '保羅書信', '腓立比書': '保羅書信',
    '歌羅西書': '保羅書信', '帖撒羅尼迦前書': '保羅書信', '帖撒羅尼迦後書': '保羅書信',
    '提摩太前書': '保羅書信', '提摩太後書': '保羅書信', '提多書': '保羅書信',
    '腓利門書': '保羅書信',
    // 普通書信
    '希伯來書': '普通書信', '雅各書': '普通書信',
    '彼得前書': '普通書信', '彼得後書': '普通書信',
    '約翰一書': '普通書信', '約翰二書': '普通書信', '約翰三書': '普通書信',
    '猶大書': '普通書信',
    // 啟示錄
    '啟示錄': '啟示錄',
  }

  function renderBookList(books: Book[]) {
    const items: ReactNode[] = []
    let lastCategory = ''
    for (const book of books) {
      const category = BOOK_CATEGORY[book.name] ?? ''
      if (!q && category && category !== lastCategory) {
        lastCategory = category
        items.push(
          <p key={`cat-${category}-${book.name}`} className="px-5 pt-3.5 pb-1 text-[10px] font-semibold tracking-[0.16em] text-[#6E675E] dark:text-[#8E867B] uppercase">
            {category}
          </p>
        )
      }
      const isExpanded = expandedBook === book.id
      const isActive = source === 'ckjv' && activeBook?.id === book.id
      const completedCount = getCkjvCompletedCount(book)
      items.push(
        <div key={book.id} data-book-id={book.id} className="px-2">
          <button
            onClick={() => {
              setExpandedBook(isExpanded ? null : book.id)
              setShowJasher(false)
            }}
            title={book.name}
            aria-expanded={isExpanded}
            className={`relative w-full text-left pl-4 pr-3 py-2 text-sm rounded-lg transition-colors active:scale-[0.99]
              ${isActive
                ? 'bg-stone-200/80 dark:bg-[#312D28] text-[#3D6147] dark:text-[#82B68F] font-medium'
                : 'text-stone-400 dark:text-[#B3ABA0] hover:bg-stone-200/60 dark:hover:bg-[#26231F]'
              }`}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute left-1.5 top-2 bottom-2 w-[2.5px] rounded-full bg-[#3D6147] dark:bg-[#82B68F]"
              />
            )}
            <span className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] opacity-50 shrink-0">{isExpanded ? '▾' : '▸'}</span>
                <span className="truncate leading-5">{book.name}</span>
              </span>
              {completedCount > 0 && (
                <span className="text-[10px] tabular-nums text-[#6E675E] dark:text-[#8E867B] shrink-0">
                  {completedCount}/{book.chapters.length}
                </span>
              )}
            </span>
          </button>
          {isExpanded && (
            <div className="flex flex-wrap gap-1.5 pl-4 pr-2 py-1.5 pb-2.5">
              {/* Context tiles — same weight, softer than chapter numbers */}
              <button
                onClick={() => { onSelectBookBackground(book.name); onClose() }}
                className="flex items-center justify-center w-9 h-9 rounded-md border border-[#3D6147]/25 bg-[#3D6147]/10 text-[10px] font-medium text-[#3D6147] transition-all active:scale-[0.95] hover:border-[#3D6147]/40 hover:bg-[#3D6147]/15 dark:border-[#82B68F]/25 dark:bg-[#82B68F]/10 dark:text-[#82B68F] dark:hover:border-[#82B68F]/40 dark:hover:bg-[#82B68F]/15"
              >
                簡介
              </button>
              {BOOK_COURSES[book.name] && (
                <button
                  onClick={() => { onSelectBookCourses(book.name); onClose() }}
                  className="flex items-center justify-center w-9 h-9 rounded-md border border-[#3D6147]/25 bg-[#3D6147]/10 text-[10px] font-medium text-[#3D6147] transition-all active:scale-[0.95] hover:border-[#3D6147]/40 hover:bg-[#3D6147]/15 dark:border-[#82B68F]/25 dark:bg-[#82B68F]/10 dark:text-[#82B68F] dark:hover:border-[#82B68F]/40 dark:hover:bg-[#82B68F]/15"
                >
                  教材
                </button>
              )}
              {book.chapters.map(ch => {
                const completed = isCkjvCompleted(book, ch.number)
                const active = source === 'ckjv' && activeBook?.id === book.id && activeChapter?.number === ch.number
                return (
                  <button
                    key={ch.number}
                    onClick={() => onSelectCkjvChapter(book, ch)}
                    aria-current={active ? 'true' : undefined}
                    className={`relative flex items-center justify-center w-9 h-9 rounded-md text-xs font-medium transition-all active:scale-[0.95]
                      ${active
                        ? 'bg-sage text-white dark:bg-sage-dark dark:text-[#161513] shadow-sm'
                        : completed
                        ? 'bg-stone-200/70 dark:bg-[#26231F] text-stone-400 dark:text-[#8E867B] hover:bg-stone-200 dark:hover:bg-[#3B3630]'
                        : 'bg-stone-200/90 dark:bg-[#312D28] text-stone-500 dark:text-[#D6CFC4] hover:bg-stone-300/80 dark:hover:bg-[#3B3630]'
                      }`}
                  >
                    {ch.number}
                    {completed && !active && (
                      <span className="absolute bottom-1 right-1 h-1 w-1 rounded-full bg-sage/60 dark:bg-sage-dark/60" aria-hidden="true" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )
    }
    return <>{items}</>
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Search */}
      <div className="px-3 pt-2.5 pb-2 shrink-0">
        <div className="relative flex items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="篩選書卷…"
            aria-label="篩選書卷"
            className="w-full h-9 pl-3 pr-8 text-sm rounded-lg border border-stone-200 dark:border-[#312D28] bg-stone-50 dark:bg-[#161513] text-stone-500 dark:text-[#EAE4D8] placeholder-[#6E675E]/70 dark:placeholder-[#8E867B] focus:outline-none focus:border-[#3D6147] dark:focus:border-[#82B68F] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="清除篩選"
              className="absolute right-1 inline-flex h-7 w-7 items-center justify-center rounded-md text-stone-400 dark:text-[#8E867B] hover:bg-stone-100 dark:hover:bg-[#26231F] transition-colors"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Scrollable content */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto pb-6">
        {/* 目前位置 */}
        {currentChapterLabel && !q && (
          <div className="mx-3 mb-2 rounded-lg bg-stone-50/80 dark:bg-[#161513]/70 border border-stone-200/70 dark:border-[#312D28]/80 px-3 py-2">
            <p className="text-[10px] font-semibold text-[#6E675E] dark:text-[#8E867B] uppercase tracking-[0.16em]">目前停留</p>
            <p className="mt-0.5 text-sm font-medium text-stone-500 dark:text-[#EAE4D8] truncate">{currentChapterLabel}</p>
          </div>
        )}

        {/* Empty search state */}
        {q && filteredOld.length === 0 && filteredNew.length === 0 && !jasherMatches && (
          <p className="px-4 py-8 text-center text-xs text-stone-400 dark:text-[#8E867B]">
            找不到符合「{searchQuery}」的書卷
          </p>
        )}

        {/* 書卷 */}
        <div className="py-1">
          {filteredOld.length > 0 && (
            <>
              <button
                onClick={() => setOldExpanded(!oldExpanded)}
                aria-expanded={oldExpanded}
                className="w-full flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-400 dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0] tracking-[0.16em] transition-colors"
              >
                <span className="text-[10px]">{oldExpanded ? '▾' : '▸'}</span>舊約
              </button>
              {oldExpanded && <div className="pb-1">{renderBookList(filteredOld)}</div>}
            </>
          )}
          {filteredNew.length > 0 && (
            <>
              <button
                onClick={() => setNewExpanded(!newExpanded)}
                aria-expanded={newExpanded}
                className="w-full flex items-center gap-1.5 px-4 py-2 mt-1 text-xs font-semibold text-stone-400 dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0] tracking-[0.16em] transition-colors"
              >
                <span className="text-[10px]">{newExpanded ? '▾' : '▸'}</span>新約
              </button>
              {newExpanded && <div className="pb-1">{renderBookList(filteredNew)}</div>}
            </>
          )}
          {jasher && jasherMatches && (
            <div className="mt-1">
              <button
                onClick={() => setShowJasher(!showJasher)}
                aria-expanded={showJasher}
                className={`w-full flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-[0.16em] transition-colors
                  ${source === 'jasher'
                    ? 'text-[#3D6147] dark:text-[#82B68F]'
                    : 'text-stone-400 dark:text-[#8E867B] hover:text-stone-500 dark:hover:text-[#B3ABA0]'
                  }`}
              >
                <span className="text-[10px]">{showJasher ? '▾' : '▸'}</span>次經 · 雅煞珥書
              </button>
              {showJasher && (
                <div className="flex flex-wrap gap-1.5 pl-6 pr-3 pb-2 pt-1">
                  {jasher.chapters.map(ch => {
                    const completed = isJasherCompleted(ch.number)
                    const active = source === 'jasher' && activeChapter?.number === ch.number
                    return (
                      <button
                        key={ch.number}
                        onClick={() => onSelectJasherChapter(ch)}
                        aria-current={active ? 'true' : undefined}
                        className={`relative flex items-center justify-center w-9 h-9 rounded-md text-xs font-medium transition-all active:scale-[0.95]
                          ${active
                            ? 'bg-sage text-white dark:bg-sage-dark dark:text-[#161513] shadow-sm'
                            : completed
                            ? 'bg-stone-200/70 dark:bg-[#26231F] text-stone-400 dark:text-[#8E867B] hover:bg-stone-200 dark:hover:bg-[#3B3630]'
                            : 'bg-stone-200/90 dark:bg-[#312D28] text-stone-500 dark:text-[#D6CFC4] hover:bg-stone-300/80 dark:hover:bg-[#3B3630]'
                          }`}
                      >
                        {ch.number}
                        {completed && !active && (
                          <span className="absolute bottom-1 right-1 h-1 w-1 rounded-full bg-sage/60 dark:bg-sage-dark/60" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

