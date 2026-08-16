/**
 * Splits a DOM element's text into word-level <span> elements so GSAP
 * can animate each word independently while preserving natural spacing.
 *
 * Each word is wrapped in:
 *   <span class="word-outer"> (layout wrapper; no clipping)
 *     <span class="word-inner">word</span>
 *   </span>
 *
 * The original whitespace is preserved exactly once as a text node between
 * word wrappers so the rendered typography remains natural.
 */
export function splitWords(el: HTMLElement): HTMLElement[] {
  const existing = Array.from(el.querySelectorAll<HTMLElement>('.word-inner'))
  if (existing.length) {
    el.dataset.splitText = 'true'
    return existing
  }

  const text = el.textContent ?? ''
  const chunks = text.split(/(\s+)/)
  const fragment = document.createDocumentFragment()

  chunks.forEach((chunk) => {
    if (!chunk) return

    if (/^\s+$/.test(chunk)) {
      fragment.appendChild(document.createTextNode(chunk))
      return
    }

    const wordOuter = document.createElement('span')
    wordOuter.className = 'word-outer'
    Object.assign(wordOuter.style, {
      display: 'inline-block',
      margin: '0',
      padding: '0',
      overflow: 'visible',
      verticalAlign: 'baseline',
      whiteSpace: 'nowrap',
    })

    const wordInner = document.createElement('span')
    wordInner.className = 'word-inner'
    Object.assign(wordInner.style, {
      display: 'inline-block',
      margin: '0',
      padding: '0',
      whiteSpace: 'nowrap',
      lineHeight: 'inherit',
      verticalAlign: 'baseline',
      overflow: 'visible',
    })
    wordInner.textContent = chunk

    wordOuter.appendChild(wordInner)
    fragment.appendChild(wordOuter)
  })

  el.replaceChildren(fragment)
  el.dataset.splitText = 'true'

  return Array.from(el.querySelectorAll<HTMLElement>('.word-inner'))
}
