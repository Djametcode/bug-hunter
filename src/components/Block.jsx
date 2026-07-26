import { useState } from 'react'
import Challenge from './Challenge.jsx'
import { highlight } from '../lib/highlight.jsx'

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    }).catch(() => {})
  }
  return (
    <div className="codeblock">
      <div className="codeblock-head">
        <span className="codeblock-lang">{lang || 'text'}</span>
        <button className="copy-btn" onClick={copy} aria-label="Salin kode">
          {copied ? '✓ tersalin' : 'salin'}
        </button>
      </div>
      <pre><code>{highlight(code, lang)}</code></pre>
    </div>
  )
}

// render inline markdown-ish: `code`, **bold**, [text](url)
function inline(text) {
  const nodes = []
  let rest = text
  let key = 0
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/
  while (rest.length) {
    const m = rest.match(regex)
    if (!m) { nodes.push(rest); break }
    if (m.index > 0) nodes.push(rest.slice(0, m.index))
    const tok = m[0]
    if (tok.startsWith('`')) {
      nodes.push(<code className="inline" key={key++}>{tok.slice(1, -1)}</code>)
    } else if (tok.startsWith('**')) {
      nodes.push(<b key={key++}>{tok.slice(2, -2)}</b>)
    } else {
      const lm = tok.match(/\[([^\]]+)\]\(([^)]+)\)/)
      nodes.push(<a href={lm[2]} target="_blank" rel="noreferrer" key={key++}>{lm[1]}</a>)
    }
    rest = rest.slice(m.index + tok.length)
  }
  return nodes
}

function Anchor({ href }) {
  if (!href) return null
  return <a className="head-anchor" href={href} aria-label="Tautan ke bagian ini">#</a>
}

export default function Block({ b, headingId, moduleId }) {
  const href = headingId ? `#${moduleId}#${headingId}` : null
  switch (b.type) {
    case 'h':
      return <h2 className="sec" id={headingId}>{b.text}<Anchor href={href} /></h2>
    case 'h3':
      return <h3 className="sub" id={headingId}>{b.text}<Anchor href={href} /></h3>
    case 'p':
      return <p className="para">{inline(b.text)}</p>
    case 'code':
      return <CodeBlock lang={b.lang} code={b.code} />
    case 'list':
      return (
        <ul className="list">
          {b.items.map((it, i) => <li key={i}>{inline(it)}</li>)}
        </ul>
      )
    case 'olist':
      return (
        <ol className="list">
          {b.items.map((it, i) => <li key={i}>{inline(it)}</li>)}
        </ol>
      )
    case 'callout': {
      const icons = { info: 'ℹ️', tip: '💡', warn: '⚠️', danger: '🚨' }
      return (
        <div className={`callout ${b.variant}`}>
          <span className="ci">{icons[b.variant] || 'ℹ️'}</span>
          <div>{inline(b.text)}</div>
        </div>
      )
    }
    case 'table':
      return (
        <div className="tablewrap">
          <table className="t">
            <thead>
              <tr>{b.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'pills':
      return (
        <div className="pill-row">
          {b.items.map((p, i) => <span className="pill" key={i}>{p}</span>)}
        </div>
      )
    case 'divider':
      return <hr className="divider" />
    case 'challenge':
      return <Challenge c={b.challenge} />
    default:
      return null
  }
}
