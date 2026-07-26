import { useState, useEffect, useRef, useMemo } from 'react'
import { MODULES } from '../content/index.js'
import { buildSearchIndex, searchIndex } from '../lib/content.js'

const INDEX = buildSearchIndex(MODULES)

export default function SearchPalette({ open, onClose, onNavigate }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const results = useMemo(() => (q ? searchIndex(INDEX, q) : []), [q])

  useEffect(() => {
    if (open) {
      setQ('')
      setActive(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => { setActive(0) }, [q])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
      else if (e.key === 'Enter') {
        e.preventDefault()
        const r = results[active]
        if (r) select(r)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, results, active])

  useEffect(() => {
    const el = listRef.current?.querySelector('.sp-item.active')
    el?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const select = (r) => {
    onNavigate(r.moduleId, r.anchor)
    onClose()
  }

  if (!open) return null

  return (
    <div className="sp-overlay" onMouseDown={onClose}>
      <div className="sp-panel" role="dialog" aria-modal="true" aria-label="Cari materi" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sp-input-wrap">
          <span className="sp-ico" aria-hidden>🔍</span>
          <input
            ref={inputRef}
            className="sp-input"
            placeholder="Cari modul, kerentanan, payload…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            spellCheck={false}
            aria-label="Kata kunci pencarian"
          />
          <kbd className="sp-esc">Esc</kbd>
        </div>
        <div className="sp-results" ref={listRef}>
          {q && results.length === 0 && (
            <div className="sp-empty">Tidak ada hasil untuk "{q}".</div>
          )}
          {!q && (
            <div className="sp-hint-empty">
              Ketik untuk mencari di seluruh {MODULES.length} modul. Navigasi dengan <kbd>↑</kbd> <kbd>↓</kbd>, buka dengan <kbd>↵</kbd>.
            </div>
          )}
          {results.map((r, i) => (
            <button
              key={r.id}
              className={`sp-item ${i === active ? 'active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => select(r)}
            >
              <span className="sp-item-ico" aria-hidden>{r.isHeading ? '#' : r.icon}</span>
              <span className="sp-item-body">
                <span className="sp-item-title">{r.title}</span>
                <span className="sp-item-sub">{r.isHeading ? r.subtitle : r.group}</span>
              </span>
              {!r.isHeading && r.level && <span className={`sp-tag level-${r.level}`}>{r.level}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
