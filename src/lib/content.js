/* Helper murni untuk konten: slug heading, ekstraksi TOC, & indeks pencarian. */

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[`*_[\]()]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'section'
}

// id heading yang stabil & unik per modul: "<slug>" atau "<slug>-2" bila bentrok.
export function moduleHeadings(mod) {
  const out = []
  const seen = {}
  ;(mod.blocks || []).forEach((b, i) => {
    if (b.type === 'h' || b.type === 'h3') {
      let base = slugify(b.text)
      if (seen[base] != null) { seen[base]++; base = `${base}-${seen[base]}` }
      else seen[base] = 1
      out.push({ id: base, text: b.text, level: b.type === 'h' ? 2 : 3, index: i })
    }
  })
  return out
}

// Peta index-block -> id heading, dipakai Block untuk memasang anchor.
export function headingIdMap(mod) {
  const map = {}
  moduleHeadings(mod).forEach((h) => { map[h.index] = h.id })
  return map
}

// Buang penanda inline markdown untuk teks pencarian bersih.
function strip(text) {
  return String(text)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
}

// Kumpulkan seluruh teks yang bisa dicari dari sebuah block.
function blockText(b) {
  switch (b.type) {
    case 'h': case 'h3': case 'p': case 'callout': return strip(b.text || '')
    case 'list': case 'olist': case 'pills': return (b.items || []).map(strip).join(' ')
    case 'code': return b.code || ''
    case 'table': return [...(b.headers || []), ...(b.rows || []).flat()].map(strip).join(' ')
    case 'challenge': {
      const c = b.challenge || {}
      return [c.title, c.prompt, c.hint, c.explain].filter(Boolean).map(strip).join(' ')
    }
    default: return ''
  }
}

// Bangun indeks pencarian datar: satu entri per (modul) + entri per heading.
export function buildSearchIndex(modules) {
  const entries = []
  modules.forEach((m) => {
    const body = (m.blocks || []).map(blockText).join(' · ')
    entries.push({
      id: m.id, anchor: null, moduleId: m.id, group: m.group,
      title: m.title, navTitle: m.navTitle || m.title, subtitle: m.subtitle || '',
      icon: m.icon, level: m.level, haystack: (m.title + ' ' + (m.subtitle || '') + ' ' + body).toLowerCase(),
    })
    moduleHeadings(m).forEach((h) => {
      entries.push({
        id: m.id + '#' + h.id, anchor: h.id, moduleId: m.id, group: m.group,
        title: h.text, navTitle: m.navTitle || m.title, subtitle: `${m.navTitle || m.title} › bagian`,
        icon: m.icon, level: m.level, isHeading: true, haystack: h.text.toLowerCase(),
      })
    })
  })
  return entries
}

// Skoring sederhana: cocok di judul > subtitle > isi. Mendukung multi-kata.
export function searchIndex(index, query) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const scored = []
  for (const e of index) {
    let score = 0
    let ok = true
    for (const t of terms) {
      const inTitle = e.title.toLowerCase().includes(t)
      const inSub = e.subtitle.toLowerCase().includes(t)
      const inBody = e.haystack.includes(t)
      if (!inBody && !inTitle && !inSub) { ok = false; break }
      if (inTitle) score += 10
      if (inSub) score += 4
      if (inBody) score += 1
    }
    if (!ok) continue
    if (e.title.toLowerCase() === q) score += 50
    if (e.title.toLowerCase().startsWith(q)) score += 20
    if (!e.isHeading) score += 2
    scored.push({ e, score })
  }
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, 40).map((s) => s.e)
}
