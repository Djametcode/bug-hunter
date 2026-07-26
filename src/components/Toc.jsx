import { useState, useEffect } from 'react'
import { moduleHeadings } from '../lib/content.js'

export default function Toc({ module: mod, scrollRoot }) {
  const headings = moduleHeadings(mod)
  const [activeId, setActiveId] = useState(headings[0]?.id)

  useEffect(() => {
    setActiveId(headings[0]?.id)
  }, [mod.id])

  useEffect(() => {
    if (headings.length === 0) return
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter(Boolean)
    if (els.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { root: scrollRoot?.current || null, rootMargin: '0px 0px -70% 0px', threshold: 0 }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [mod.id])

  if (headings.length < 2) return null

  const go = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      history.replaceState(null, '', '#' + mod.id + '#' + id)
      setActiveId(id)
    }
  }

  return (
    <nav className="toc" aria-label="Daftar isi modul">
      <div className="toc-title">Di halaman ini</div>
      <ul>
        {headings.map((h) => (
          <li key={h.id} className={`toc-l${h.level} ${h.id === activeId ? 'active' : ''}`}>
            <a
              href={'#' + mod.id + '#' + h.id}
              onClick={(e) => { e.preventDefault(); go(h.id) }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
