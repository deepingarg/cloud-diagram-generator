/**
 * Cloud Architecture DSL Parser
 *
 * DSL Syntax:
 *   // Comment
 *   group <id> "<label>" {
 *     aws.ec2 <id> "<label>"
 *     gcp.gke <id> "<label>"
 *     azure.aks <id> "<label>"
 *     generic.server <id> "<label>"
 *     // nested groups supported
 *   }
 *   <from-id> -> <to-id> "<optional label>"
 *   <from-id> -> <to-id> [dashed]
 */

// ─── Token types ──────────────────────────────────────────────────────────────
const T = {
  GROUP: 'GROUP',
  LBRACE: 'LBRACE',
  RBRACE: 'RBRACE',
  ARROW: 'ARROW',
  STYLE: 'STYLE',
  STRING: 'STRING',
  IDENT: 'IDENT',
  DOT: 'DOT',
  COMMENT: 'COMMENT',
  EOF: 'EOF',
}

function tokenize(src) {
  const tokens = []
  let i = 0
  while (i < src.length) {
    // whitespace
    if (/\s/.test(src[i])) { i++; continue }
    // single-line comment
    if (src[i] === '/' && src[i + 1] === '/') {
      let j = i
      while (j < src.length && src[j] !== '\n') j++
      tokens.push({ type: T.COMMENT, value: src.slice(i + 2, j).trim() })
      i = j
      continue
    }
    // arrow ->
    if (src[i] === '-' && src[i + 1] === '>') {
      tokens.push({ type: T.ARROW, value: '->' })
      i += 2; continue
    }
    // braces
    if (src[i] === '{') { tokens.push({ type: T.LBRACE, value: '{' }); i++; continue }
    if (src[i] === '}') { tokens.push({ type: T.RBRACE, value: '}' }); i++; continue }
    // dot
    if (src[i] === '.') { tokens.push({ type: T.DOT, value: '.' }); i++; continue }
    // brackets [dashed] [dotted]
    if (src[i] === '[') {
      let j = i + 1
      while (j < src.length && src[j] !== ']') j++
      tokens.push({ type: T.STYLE, value: src.slice(i + 1, j).trim() })
      i = j + 1; continue
    }
    // quoted string
    if (src[i] === '"') {
      let j = i + 1
      while (j < src.length && src[j] !== '"') {
        if (src[j] === '\\') j++
        j++
      }
      tokens.push({ type: T.STRING, value: src.slice(i + 1, j) })
      i = j + 1; continue
    }
    // identifier
    if (/[a-zA-Z_]/.test(src[i])) {
      let j = i
      while (j < src.length && /[a-zA-Z0-9_\-]/.test(src[j])) j++
      const val = src.slice(i, j)
      if (val === 'group') tokens.push({ type: T.GROUP, value: val })
      else tokens.push({ type: T.IDENT, value: val })
      i = j; continue
    }
    i++ // skip unknown chars
  }
  tokens.push({ type: T.EOF })
  return tokens
}

// ─── Parser ────────────────────────────────────────────────────────────────
function parse(tokens) {
  let pos = 0
  const peek = () => tokens[pos]
  const eat = (type) => {
    if (tokens[pos].type === type) return tokens[pos++]
    throw new Error(`Expected ${type} but got ${tokens[pos].type} (${tokens[pos].value})`)
  }
  const tryEat = (type) => {
    if (tokens[pos].type === type) return tokens[pos++]
    return null
  }

  const nodes = []      // flat list of all nodes
  const groups = []     // flat list of all groups
  const edges = []      // connections

  function parseStatements(parentId = null) {
    while (peek().type !== T.EOF && peek().type !== T.RBRACE) {
      const tok = peek()

      // comment
      if (tok.type === T.COMMENT) { pos++; continue }

      // group <id> "<label>" { ... }
      if (tok.type === T.GROUP) {
        pos++
        const id = eat(T.IDENT).value
        const label = tryEat(T.STRING)?.value || id
        eat(T.LBRACE)
        groups.push({ id, label, parentId })
        parseStatements(id)
        eat(T.RBRACE)
        continue
      }

      // <provider>.<service> <id> "<label>"
      if (tok.type === T.IDENT) {
        const next = tokens[pos + 1]
        if (next && next.type === T.DOT) {
          const provider = eat(T.IDENT).value
          eat(T.DOT)
          const service = eat(T.IDENT).value
          const id = eat(T.IDENT).value
          const label = tryEat(T.STRING)?.value || id
          nodes.push({ id, provider, service, label, parentId })
          continue
        }

        // connection: <id> -> <id> [style] "<label>"
        if (next && next.type === T.ARROW) {
          const fromId = eat(T.IDENT).value
          eat(T.ARROW)
          const toId = eat(T.IDENT).value
          let style = 'solid'
          let edgeLabel = ''
          // optional [style] or "<label>" in any order
          if (peek().type === T.STYLE) style = eat(T.STYLE).value
          if (peek().type === T.STRING) edgeLabel = eat(T.STRING).value
          if (peek().type === T.STYLE) style = eat(T.STYLE).value
          edges.push({ fromId, toId, label: edgeLabel, style })
          continue
        }

        // lone identifier — skip gracefully
        pos++
        continue
      }

      pos++ // skip anything else
    }
  }

  parseStatements()
  return { nodes, groups, edges }
}

// ─── Public API ────────────────────────────────────────────────────────────
export function parseDSL(src) {
  try {
    const tokens = tokenize(src)
    return parse(tokens)
  } catch (e) {
    console.warn('DSL parse error:', e.message)
    return { nodes: [], groups: [], edges: [], error: e.message }
  }
}

export const DEFAULT_DSL = ``
