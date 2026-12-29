import messages from './messages.json'

export const languages = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文（台灣）',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  fr: 'Français',
  de: 'Deutsch',
  'pt-BR': 'Português (Brasil)',
  es: 'Español',
}
type Locale = keyof typeof languages
const locales = Object.keys(languages) as Locale[]
const key = 'panda.locale'
function initial(): Locale {
  try {
    const saved = localStorage.getItem(key)
    if (saved && locales.includes(saved as Locale)) return saved as Locale
  } catch {
    /* Storage is optional. */
  }
  const browser = navigator.language
  if (/^zh-(TW|Hant|HK|MO)/i.test(browser)) return 'zh-TW'
  return locales.find((l) => l.split('-')[0] === browser.split('-')[0]) ?? 'zh-CN'
}
let locale = initial()
const catalog: Record<string, string[]> = messages
const han = /[\u3400-\u9fff]/
const entries = Object.keys(catalog).sort((a, b) => b.length - a.length)
const phrases = new Map<string, string[]>()
for (const entry of entries) {
  const list = phrases.get(entry[0]) ?? []
  list.push(entry)
  phrases.set(entry[0], list)
}
const cache = new Map<string, string>()
// Keep score counters, keys, and punctuation around translated phrases intact.
export function t(raw: string): string {
  if (locale === 'zh-CN' || !han.test(raw)) return raw
  const column = locales.indexOf(locale) - 1
  if (catalog[raw]) return catalog[raw][column]
  const saved = cache.get(raw)
  if (saved !== undefined) return saved
  let value = '',
    lastWord = false
  for (let i = 0; i < raw.length;) {
    const phrase = phrases.get(raw[i])?.find((p) => raw.startsWith(p, i))
    if (!phrase) {
      value += raw[i++]
      lastWord = false
      continue
    }
    if (lastWord && !['zh-TW', 'ja'].includes(locale)) value += ' '
    value += catalog[phrase][column]
    i += phrase.length
    lastWord = true
  }
  if (cache.size > 1000) cache.clear()
  cache.set(raw, value)
  return value
}

const attrs = ['title', 'aria-label', 'alt']
const source = new WeakMap<Node, { raw: string; display: string }>()
function translateNode(node: Node) {
  if (node instanceof Text || node instanceof Attr) {
    const prev = source.get(node)
    const value = node.nodeValue || ''
    const raw = prev?.display === value ? prev.raw : value
    if (!han.test(raw)) return
    const display = t(raw)
    source.set(node, { raw, display })
    if (display !== value) node.nodeValue = display
  } else if (node instanceof Element) {
    if (node.tagName === 'OPTION') return
    for (const name of attrs) {
      const a = node.getAttributeNode(name)
      if (a) translateNode(a)
    }
    node.childNodes.forEach(translateNode)
  }
}
function updateDocument() {
  document.documentElement.lang = locale
  document.title = locale === 'zh-CN' ? '小熊猫出逃计划 · 从动物园到外滩' : t('小熊猫出逃计划')
  const load = document.getElementById('load')
  if (load) load.textContent = t('正在打开小熊猫馆…')
}
updateDocument()
// Only inspect new UI fragments and accessibility labels. Never translate IDs, saves or game state.
export function watchHud(root: HTMLElement) {
  const watcher = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'attributes') {
        const a = (r.target as Element).getAttributeNode(r.attributeName!)
        if (a) translateNode(a)
      } else if (r.type === 'characterData') translateNode(r.target)
      else r.addedNodes.forEach(translateNode)
    }
  })
  function refresh() {
    watcher.disconnect()
    cache.clear()
    updateDocument()
    translateNode(root)
    if (locale !== 'zh-CN')
      watcher.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributeFilter: attrs,
      })
  }
  refresh()
  root.addEventListener('change', (e) => {
    if (!(e.target instanceof HTMLSelectElement) || e.target.id !== 'language') return
    locale = e.target.value as Locale
    try {
      localStorage.setItem(key, locale)
    } catch {
      /* keep selection in memory */
    }
    refresh()
  })
}
export function languageOptions() {
  return locales
    .map(
      (l) =>
        `<option lang="${l}" value="${l}" ${locale === l ? 'selected' : ''}>${languages[l]}</option>`,
    )
    .join('')
}
