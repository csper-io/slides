const cspGrammar = {
  name: 'csp',
  scopeName: 'source.csp',
  displayName: 'Content-Security-Policy',
  aliases: ['content-security-policy'],
  patterns: [
    { include: '#comment' },
    { include: '#header' },
    { include: '#directive' },
    { include: '#nonce' },
    { include: '#hash' },
    { include: '#unsafe-keyword' },
    { include: '#keyword' },
    { include: '#quoted-source' },
    { include: '#url-source' },
    { include: '#scheme-source' },
    { include: '#path-source' },
    { include: '#host-source' },
    { include: '#punctuation' },
  ],
  repository: {
    comment: {
      name: 'comment.line.number-sign.csp',
      match: '#.*$',
    },
    header: {
      match: '\\b(Content-Security-Policy(?:-Report-Only)?|X-Content-Security-Policy|X-WebKit-CSP)(\\s*:)',
      captures: {
        1: { name: 'entity.name.type.header.csp' },
        2: { name: 'punctuation.separator.key-value.csp' },
      },
    },
    directive: {
      name: 'keyword.control.directive.csp',
      match:
        '(?<![-\'/A-Za-z0-9])(?:default-src|script-src(?:-elem|-attr)?|style-src(?:-elem|-attr)?|img-src|font-src|connect-src|media-src|object-src|frame-src|child-src|worker-src|manifest-src|prefetch-src|fenced-frame-src|base-uri|sandbox|plugin-types|form-action|frame-ancestors|navigate-to|report-uri|report-to|upgrade-insecure-requests|block-all-mixed-content|require-trusted-types-for|trusted-types|require-sri-for|webrtc)(?![-A-Za-z0-9])',
    },
    nonce: {
      name: 'constant.numeric.nonce.csp',
      match: "'nonce-[A-Za-z0-9+/=_-]+'",
    },
    hash: {
      name: 'constant.numeric.hash.csp',
      match: "'sha(?:256|384|512)-[A-Za-z0-9+/=_-]+'",
    },
    'unsafe-keyword': {
      name: 'storage.type.unsafe.csp',
      match: "'(?:unsafe-inline|unsafe-eval|unsafe-hashes|unsafe-allow-redirects)'",
    },
    keyword: {
      name: 'constant.other.keyword.csp',
      match: "'(?:self|none|strict-dynamic|report-sample|wasm-unsafe-eval|allow-duplicates|script)'",
    },
    'quoted-source': {
      name: 'meta.source.csp',
      match: "'[^'\\s]+'",
    },
    'url-source': {
      name: 'meta.source.csp',
      match: '(?:https?|wss?)://[^\\s;,\'"]+',
    },
    'scheme-source': {
      name: 'meta.source.csp',
      match: '(?<![-A-Za-z0-9])(?:https?|data|blob|mediastream|filesystem|wss?):(?=\\s|;|,|$)',
    },
    'path-source': {
      name: 'meta.source.csp',
      match: '(?<=^|\\s)/[^\\s;,\'"]*',
    },
    'host-source': {
      name: 'meta.source.csp',
      match:
        '(?<=^|\\s)(?:\\*(?:\\.[A-Za-z0-9-]+)*|[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)+(?::(?:\\d+|\\*))?(?:/[^\\s;,\'"]*)?)(?=\\s|;|,|$)',
    },
    punctuation: {
      name: 'punctuation.terminator.directive.csp',
      match: '[;:,]',
    },
  },
}

const DIRECTIVE_NAMES = new Set([
  'default-src',
  'script-src',
  'script-src-elem',
  'script-src-attr',
  'style-src',
  'style-src-elem',
  'style-src-attr',
  'img-src',
  'font-src',
  'connect-src',
  'media-src',
  'object-src',
  'frame-src',
  'child-src',
  'worker-src',
  'manifest-src',
  'prefetch-src',
  'fenced-frame-src',
  'base-uri',
  'sandbox',
  'plugin-types',
  'form-action',
  'frame-ancestors',
  'navigate-to',
  'report-uri',
  'report-to',
  'upgrade-insecure-requests',
  'block-all-mixed-content',
  'require-trusted-types-for',
  'trusted-types',
  'require-sri-for',
  'webrtc',
])

const KEYWORD_OR_CRYPTO_RE =
  /^'(?:nonce-[A-Za-z0-9+/=_-]+|sha(?:256|384|512)-[A-Za-z0-9+/=_-]+|unsafe-inline|unsafe-eval|unsafe-hashes|unsafe-allow-redirects|self|none|strict-dynamic|report-sample|wasm-unsafe-eval|allow-duplicates|script)'$/

const SOURCE_RE =
  /^(?:'[^'\s]+'|https?:\/\/\S+|wss?:\/\/\S+|(?:https?|data|blob|mediastream|filesystem|wss?):|\/\S*|\*(?:\.[A-Za-z0-9-]+)*|[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?::(?:\d+|\*))?(?:\/\S*)?)$/

const cspColorTransformer = {
  name: 'csp-color',
  span(node: { properties: Record<string, unknown> }, _line: number, _col: number, _lineElement: unknown, token: { content: string }) {
    if (this.options.lang !== 'csp' && this.options.lang !== 'content-security-policy')
      return
    const text = token.content.trim()
    if (!text)
      return
    if (DIRECTIVE_NAMES.has(text)) {
      node.properties.style = '--shiki-dark:#6ea8fe;--shiki-light:#0d6efd'
    }
    else if (!KEYWORD_OR_CRYPTO_RE.test(text) && SOURCE_RE.test(text)) {
      node.properties.style = '--shiki-dark:#6edff6;--shiki-light:#0aa2c0'
    }
  },
}

export default () => {
  return {
    langs: [cspGrammar],
    transformers: [cspColorTransformer],
  }
}
