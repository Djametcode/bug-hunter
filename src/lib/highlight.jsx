/* ----------------------------------------------------------------------------
   Syntax highlighter ringan tanpa dependensi. Mengembalikan array React node
   dengan <span> berwarna. Tokenizer sederhana per-bahasa — cukup untuk materi
   (bash, http, sql, js, python, php, graphql, json, xml). Tidak pernah pakai
   dangerouslySetInnerHTML — semua di-render sebagai teks.
---------------------------------------------------------------------------- */

const KEYWORDS = {
  sql: /\b(SELECT|INSERT|UPDATE|DELETE|DROP|FROM|WHERE|AND|OR|NOT|NULL|UNION|ALL|JOIN|LEFT|RIGHT|INNER|OUTER|ON|ORDER|GROUP|BY|HAVING|LIMIT|OFFSET|INTO|VALUES|SET|TABLE|DATABASE|LIKE|IN|IS|AS|CASE|WHEN|THEN|ELSE|END|SLEEP|BENCHMARK|CONCAT|VERSION|USER|DATABASE)\b/gi,
  js: /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|this|typeof|instanceof|in|of|await|async|yield|try|catch|finally|throw|delete|void|null|undefined|true|false|import|from|export|default)\b/g,
  python: /\b(def|return|if|elif|else|for|while|in|is|not|and|or|import|from|as|class|try|except|finally|raise|with|lambda|None|True|False|print|pass|break|continue|global|yield|assert)\b/g,
  php: /\b(function|return|if|else|elseif|foreach|for|while|echo|print|new|class|public|private|protected|static|const|use|namespace|try|catch|throw|null|true|false|array|isset|unset|include|require|require_once|include_once|system|exec|eval)\b/gi,
  bash: /\b(sudo|curl|wget|grep|cat|echo|cd|ls|awk|sed|sort|uniq|cut|xargs|chmod|chown|ssh|scp|nc|python3?|go|git|docker|npm|node|for|do|done|while|if|then|fi|else|export|source)\b/g,
  graphql: /\b(query|mutation|subscription|fragment|on|type|input|enum|interface|union|scalar|schema|directive|extend|implements|true|false|null)\b/g,
  http: /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|TRACE|CONNECT)\b/,
}

const COMMENT = {
  bash: /#.*/,
  python: /#.*/,
  sql: /--.*|#.*/,
  js: /\/\/.*/,
  php: /\/\/.*|#.*/,
  graphql: /#.*/,
}

function esc(s) { return s }

// Tokenizer generik berbasis prioritas: comment > string > number > keyword.
function highlightLine(line, lang, key) {
  const nodes = []
  let rest = line
  let i = 0
  const kw = KEYWORDS[lang]
  const cmt = COMMENT[lang]

  // baris komentar penuh
  if (cmt) {
    const cm = rest.match(cmt)
    if (cm && cm.index === rest.length - cm[0].length && rest.slice(0, cm.index).trim() === '') {
      return [<span className="tok-cmt" key={key}>{rest}</span>]
    }
  }

  const patterns = []
  if (cmt) patterns.push({ re: cmt, cls: 'tok-cmt' })
  patterns.push({ re: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/, cls: 'tok-str' })
  patterns.push({ re: /\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b/, cls: 'tok-num' })
  if (kw && lang !== 'http') patterns.push({ re: kw, cls: 'tok-kw' })

  let guard = 0
  while (rest.length && guard++ < 500) {
    let best = null
    for (const p of patterns) {
      p.re.lastIndex = 0
      const m = rest.match(p.re)
      if (m && (best === null || m.index < best.index)) best = { index: m.index, tok: m[0], cls: p.cls }
      if (best && best.index === 0) break
    }
    if (!best) { nodes.push(esc(rest)); break }
    if (best.index > 0) nodes.push(esc(rest.slice(0, best.index)))
    nodes.push(<span className={best.cls} key={key + '-' + i++}>{best.tok}</span>)
    rest = rest.slice(best.index + best.tok.length)
  }
  return nodes
}

export function highlight(code, lang) {
  const l = (lang || 'text').toLowerCase()
  const lines = code.split('\n')
  return lines.map((line, li) => {
    let content
    if (l === 'http') {
      // baris pertama = request/response line; sisanya header: value
      const kw = KEYWORDS.http
      const mm = line.match(kw)
      if (mm) {
        content = [<span className="tok-kw" key="m">{mm[0]}</span>, esc(line.slice(mm[0].length))]
      } else if (/^HTTP\/\d/.test(line)) {
        content = [<span className="tok-kw" key="h">{line}</span>]
      } else {
        const ci = line.indexOf(':')
        content = ci > 0
          ? [<span className="tok-hdr" key="k">{line.slice(0, ci)}</span>, esc(line.slice(ci))]
          : highlightLine(line, 'js', 'l' + li)
      }
    } else if (['json', 'text', 'xml', 'html'].includes(l)) {
      content = highlightLine(line, l === 'json' ? 'js' : 'js', 'l' + li)
    } else {
      content = highlightLine(line, l, 'l' + li)
    }
    return (
      <span key={li}>
        {content}{li < lines.length - 1 ? '\n' : ''}
      </span>
    )
  })
}
