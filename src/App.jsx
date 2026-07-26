import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { MODULES, GROUPS } from './content/index.js'
import Block from './components/Block.jsx'
import Toc from './components/Toc.jsx'
import SearchPalette from './components/SearchPalette.jsx'
import { loadSolved } from './components/Challenge.jsx'
import { headingIdMap } from './lib/content.js'

const CHALLENGE_IDS = MODULES.flatMap((m) =>
  (m.blocks || []).filter((b) => b.type === 'challenge').map((b) => b.challenge.id)
)
const CHALLENGE_BY_MODULE = Object.fromEntries(
  MODULES.map((m) => [m.id, (m.blocks || []).filter((b) => b.type === 'challenge').map((b) => b.challenge.id)])
)

function useChallengeCount() {
  const [n, setN] = useState(() => {
    const s = loadSolved()
    return CHALLENGE_IDS.filter((id) => s[id]).length
  })
  useEffect(() => {
    const update = () => {
      const s = loadSolved()
      setN(CHALLENGE_IDS.filter((id) => s[id]).length)
    }
    window.addEventListener('bha-challenge', update)
    return () => window.removeEventListener('bha-challenge', update)
  }, [])
  return n
}

const STORAGE_KEY = 'bha_progress_v1'
const THEME_KEY = 'bha_theme'
const COLLAPSE_KEY = 'bha_collapsed_groups'

function useProgress() {
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} }
    catch { return {} }
  })
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(done))
  }, [done])
  const toggle = (id) => setDone((d) => ({ ...d, [id]: !d[id] }))
  const reset = () => setDone({})
  return [done, toggle, reset]
}

// Route: "#moduleId" atau "#moduleId#anchor"
function parseHash() {
  const raw = location.hash.slice(1)
  if (!raw) return { id: null, anchor: null }
  const hi = raw.indexOf('#')
  if (hi === -1) return { id: raw, anchor: null }
  return { id: raw.slice(0, hi), anchor: raw.slice(hi + 1) }
}

function useHashRoute(defaultId) {
  const [route, setRoute] = useState(() => {
    const p = parseHash()
    return { id: p.id || defaultId, anchor: p.anchor }
  })
  useEffect(() => {
    const onHash = () => {
      const p = parseHash()
      setRoute({ id: p.id || defaultId, anchor: p.anchor })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [defaultId])
  const go = (nextId, anchor) => {
    location.hash = anchor ? `${nextId}#${anchor}` : nextId
  }
  return [route, go]
}

function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}

export default function App() {
  const [done, toggle, resetProgress] = useProgress()
  const [route, go] = useHashRoute(MODULES[0].id)
  const activeId = route.id
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const challengesSolved = useChallengeCount()
  const contentRef = useRef(null)
  const navRef = useRef(null)

  const [collapsed, setCollapsed] = useState(() => {
    try { return JSON.parse(localStorage.getItem(COLLAPSE_KEY)) || {} }
    catch { return {} }
  })
  useEffect(() => { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(collapsed)) }, [collapsed])
  const toggleGroup = (title) => setCollapsed((c) => ({ ...c, [title]: !c[title] }))

  const active = useMemo(
    () => MODULES.find((m) => m.id === activeId) || MODULES[0],
    [activeId]
  )
  const idMap = useMemo(() => headingIdMap(active), [active])
  const idx = MODULES.findIndex((m) => m.id === active.id)
  const prev = MODULES[idx - 1]
  const next = MODULES[idx + 1]

  const completedCount = MODULES.filter((m) => done[m.id]).length
  const pct = Math.round((completedCount / MODULES.length) * 100)

  // progres per grup
  const groupStats = useMemo(() => {
    const stats = {}
    for (const g of GROUPS) {
      const mods = MODULES.filter((m) => m.group === g.title)
      stats[g.title] = { total: mods.length, done: mods.filter((m) => done[m.id]).length }
    }
    return stats
  }, [done])

  const solvedMap = loadSolved()
  const moduleChallengeStats = (mid) => {
    const ids = CHALLENGE_BY_MODULE[mid] || []
    if (ids.length === 0) return null
    return { total: ids.length, done: ids.filter((i) => solvedMap[i]).length }
  }

  // scroll ke atas / ke anchor saat modul berganti
  useEffect(() => {
    setMenuOpen(false)
    if (route.anchor) {
      const t = setTimeout(() => {
        const el = document.getElementById(route.anchor)
        if (el) { el.scrollIntoView({ block: 'start' }); return }
      }, 40)
      return () => clearTimeout(t)
    }
    contentRef.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [activeId, route.anchor])

  // auto-scroll item nav aktif ke dalam view
  useEffect(() => {
    const el = navRef.current?.querySelector('.nav-item.active')
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  // shortcut global: Cmd/Ctrl+K buka search, panah kiri/kanan pindah modul
  const goToModule = useCallback((mid, anchor) => go(mid, anchor), [go])
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setSearchOpen((o) => !o); return
      }
      if (e.key === '/' && !typing && !searchOpen) { e.preventDefault(); setSearchOpen(true); return }
      if (typing || searchOpen) return
      if (e.key === 'ArrowRight' && next) { go(next.id) }
      else if (e.key === 'ArrowLeft' && prev) { go(prev.id) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, searchOpen, go])

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Lompat ke konten</a>

      <div className="topbar">
        <button className="menu-toggle" onClick={() => setMenuOpen((o) => !o)} aria-label="Buka menu" aria-expanded={menuOpen}>☰</button>
        <button className="search-mini" onClick={() => setSearchOpen(true)} aria-label="Cari">🔍 Cari</button>
      </div>

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`} aria-label="Navigasi modul">
        <div className="sidebar-header">
          <div className="logo">🐛 Bug Hunter <span>Academy</span></div>
          <div className="tagline">Dari nol sampai bug hunter profesional</div>

          <button className="search-btn" onClick={() => setSearchOpen(true)}>
            <span>🔍 Cari materi…</span>
            <kbd>⌘K</kbd>
          </button>

          <div className="progress-wrap">
            <div className="progress-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="progress-label">{completedCount}/{MODULES.length} modul selesai · {pct}%</div>
            <div className="ch-count">🎯 {challengesSolved}/{CHALLENGE_IDS.length} challenge terpecahkan</div>
          </div>
        </div>

        <nav className="nav" ref={navRef} aria-label="Daftar modul">
          {GROUPS.map((group) => {
            const st = groupStats[group.title]
            const isCollapsed = collapsed[group.title]
            const allDone = st.total > 0 && st.done === st.total
            return (
              <div key={group.title} className="nav-group">
                <button
                  className={`nav-group-title ${allDone ? 'complete' : ''}`}
                  onClick={() => toggleGroup(group.title)}
                  aria-expanded={!isCollapsed}
                >
                  <span className={`caret ${isCollapsed ? 'closed' : ''}`}>▾</span>
                  <span className="ngt-text">{group.title}</span>
                  <span className="ngt-count">{st.done}/{st.total}</span>
                </button>
                {!isCollapsed && MODULES.filter((m) => m.group === group.title).map((m) => (
                  <button
                    key={m.id}
                    className={`nav-item ${m.id === active.id ? 'active' : ''} ${done[m.id] ? 'done' : ''}`}
                    onClick={() => go(m.id)}
                    aria-current={m.id === active.id ? 'page' : undefined}
                  >
                    <span className="ico" aria-hidden>{m.icon}</span>
                    <span className="nav-item-label">{m.navTitle || m.title}</span>
                    <span className="check" aria-hidden>✓</span>
                  </button>
                ))}
              </div>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="theme-btn" onClick={toggleTheme} aria-label="Ganti tema">
            {theme === 'dark' ? '☀️ Mode Terang' : '🌙 Mode Gelap'}
          </button>
          {completedCount > 0 && (
            <button
              className="reset-btn"
              onClick={() => { if (confirm('Reset semua progres modul?')) resetProgress() }}
            >
              Reset progres
            </button>
          )}
        </div>
      </aside>

      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} aria-hidden />}

      <main className="content" ref={contentRef} id="main-content" tabIndex={-1}>
        <div className="content-layout">
          <div className="content-inner">
            <div className="crumb">{active.group}</div>
            <h1 className="title">{active.title}</h1>
            {active.subtitle && <p className="subtitle">{active.subtitle}</p>}
            {active.level && (
              <span className={`level-tag level-${active.level}`}>{active.level}</span>
            )}

            {(() => {
              const cs = moduleChallengeStats(active.id)
              if (!cs) return null
              const p = Math.round((cs.done / cs.total) * 100)
              return (
                <div className="ch-progress">
                  <span>🎯</span>
                  <div className="cpbar"><div className="cpfill" style={{ width: `${p}%` }} /></div>
                  <span className="cptext">{cs.done}/{cs.total} challenge selesai</span>
                </div>
              )
            })()}

            {active.blocks.map((b, i) => (
              <Block key={i} b={b} headingId={idMap[i]} moduleId={active.id} />
            ))}

            <button
              className={`complete-btn ${done[active.id] ? 'done' : ''}`}
              onClick={() => toggle(active.id)}
            >
              {done[active.id] ? '✓ Modul ini selesai — klik untuk reset' : 'Tandai modul ini selesai'}
            </button>

            <div className="pager">
              {prev ? (
                <button className="pager-btn" onClick={() => go(prev.id)}>
                  <div className="dir">← Sebelumnya</div>
                  <span className="pt">{prev.navTitle || prev.title}</span>
                </button>
              ) : <span style={{ flex: 1 }} />}
              {next ? (
                <button className="pager-btn next" onClick={() => go(next.id)}>
                  <div className="dir">Selanjutnya →</div>
                  <span className="pt">{next.navTitle || next.title}</span>
                </button>
              ) : <span style={{ flex: 1 }} />}
            </div>
          </div>

          <div className="content-aside">
            <Toc module={active} scrollRoot={contentRef} />
          </div>
        </div>
      </main>

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={goToModule}
      />
    </div>
  )
}
