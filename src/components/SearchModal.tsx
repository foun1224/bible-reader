import { useState, useEffect, useRef, useMemo } from 'react'
import type { BibleData } from '../types'

interface SearchHit {
  bookName: string
  bookId: number
  chapter: number
  verse: number
  text: string
}

interface Props {
  isOpen: boolean
  onClose: () => void
  ckjv: BibleData | null
  onJumpTo: (sourceId: 'ckjv' | 'jasher', bookId: number | undefined, chapter: number, verse?: number) => void
}

function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
  return parts.map((p, i) =>
    p.toLowerCase() === query.toLowerCase()
      ? <mark key={i} className="bg-sage/25 dark:bg-sage-dark/30 text-inherit rounded-sm px-0.5">{p}</mark>
      : p
  )
}

const MAX_RESULTS = 60

export default function SearchModal({ isOpen, onClose, ckjv, onJumpTo }: Props) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [isOpen])

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim()
    if (!ckjv || q.length < 2) return []
    const results: SearchHit[] = []
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    for (const book of ckjv.books) {
      for (const ch of book.chapters) {
        for (const v of ch.verses) {
          if (re.test(v.text)) {
            results.push({ bookName: book.name, bookId: book.id as number, chapter: ch.number, verse: v.number, text: v.text })
            if (results.length >= MAX_RESULTS) return results
          }
        }
      }
    }
    return results
  }, [query, ckjv])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown' && hits.length > 0) {
        e.preventDefault()
        setSelectedIndex(i => (i + 1) % hits.length)
      } else if (e.key === 'ArrowUp' && hits.length > 0) {
        e.preventDefault()
        setSelectedIndex(i => (i - 1 + hits.length) % hits.length)
      } else if (e.key === 'Enter' && hits.length > 0 && hits[selectedIndex]) {
        e.preventDefault()
        const hit = hits[selectedIndex]
        onJumpTo('ckjv', hit.bookId, hit.chapter, hit.verse)
        onClose()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onClose, hits, selectedIndex, onJumpTo])

  useEffect(() => {
    const item = listRef.current?.children[selectedIndex] as HTMLElement | undefined
    item?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  function handleJump(hit: SearchHit) {
    onJumpTo('ckjv', hit.bookId, hit.chapter, hit.verse)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center pt-[8vh] sm:pt-[10vh] px-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="搜尋經文"
    >
      <div
        className="w-full max-w-xl bg-paper dark:bg-[#26231F] rounded-2xl shadow-editorial dark:shadow-editorial-dark border border-stone-200 dark:border-[#312D28] flex flex-col overflow-hidden animate-popoverIn"
        style={{ maxHeight: '72vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-200 dark:border-[#312D28] shrink-0">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="text-stone-400 dark:text-[#B3ABA0] shrink-0" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="輸入關鍵字搜尋經文…"
            className="flex-1 text-sm bg-transparent text-stone-500 dark:text-[#EAE4D8] placeholder-[#6E675E]/70 dark:placeholder-[#8E867B] outline-none"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); inputRef.current?.focus() }}
              aria-label="清除搜尋"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-stone-400 dark:text-[#8E867B] hover:bg-stone-100 dark:hover:bg-[#312D28] transition-colors"
            >
              ×
            </button>
          )}
          <kbd className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-[#312D28] text-stone-400 dark:text-[#8E867B]">
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto">
          {query.trim().length < 2 && (
            <p className="px-5 py-8 text-sm text-stone-400 dark:text-[#8E867B] text-center">
              輸入至少 2 個字開始搜尋
            </p>
          )}

          {query.trim().length >= 2 && hits.length === 0 && (
            <p className="px-5 py-8 text-sm text-stone-400 dark:text-[#8E867B] text-center">
              找不到符合「{query}」的經文
            </p>
          )}

          {hits.length > 0 && (
            <>
              <p className="px-4 pt-3 pb-1.5 text-[10px] font-semibold text-[#6E675E] dark:text-[#8E867B] tracking-[0.16em] uppercase">
                {hits.length < MAX_RESULTS ? `${hits.length} 筆結果` : `顯示前 ${MAX_RESULTS} 筆結果`}
              </p>
              <ul ref={listRef} role="listbox">
                {hits.map((h, i) => {
                  const isSelected = i === selectedIndex
                  return (
                    <li key={`${h.bookId}-${h.chapter}-${h.verse}-${i}`} role="option" aria-selected={isSelected}>
                      <button
                        onClick={() => handleJump(h)}
                        onMouseEnter={() => setSelectedIndex(i)}
                        className={`w-full text-left px-4 py-3 transition-colors flex flex-col gap-0.5 ${
                          isSelected
                            ? 'bg-stone-100 dark:bg-[#1A1815]'
                            : 'hover:bg-stone-100/70 dark:hover:bg-[#1A1815]/70'
                        }`}
                      >
                        <span className="text-[11px] font-medium text-[#3D6147] dark:text-[#82B68F]">
                          {h.bookName} {h.chapter}:{h.verse}
                        </span>
                        <span className="text-sm text-stone-500 dark:text-[#EAE4D8] leading-relaxed">
                          {highlight(h.text, query.trim())}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="h-2" />
            </>
          )}
        </div>

        {hits.length > 0 && (
          <div className="hidden sm:flex items-center justify-between px-4 py-2 border-t border-stone-200/70 dark:border-[#312D28] text-[11px] text-[#6E675E] dark:text-[#8E867B] shrink-0">
            <span>↑↓ 切換結果 · Enter 前往該節</span>
            <span>點擊直接跳至經文</span>
          </div>
        )}
      </div>
    </div>
  )
}
