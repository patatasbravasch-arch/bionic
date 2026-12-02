/**
 * Fonts offered by name in the font picker are not installed on most
 * devices. Without an @font-face rule the browser silently falls back to
 * the generic family, so the picker appears to do nothing. We declare the
 * faces ourselves (pinned Fontsource files on jsDelivr, CORS-enabled) and
 * the browser downloads them only when a family is actually used.
 */

const CDN = 'https://cdn.jsdelivr.net/npm/@fontsource'

// Regular + bold so bionic emphasis (500–900) gets a real bold face.
const WEIGHTS = [400, 700] as const
const STYLES = ['normal', 'italic'] as const

const LATIN_RANGE =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
const LATIN_EXT_RANGE =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'

type WebFont = {
  family: string
  pkg: string
  version: string
  subsets: Array<[subset: string, range: string | null]>
}

export const WEB_FONTS: WebFont[] = [
  {
    family: 'Atkinson Hyperlegible',
    pkg: 'atkinson-hyperlegible',
    version: '5.3.0',
    subsets: [['latin-ext', LATIN_EXT_RANGE], ['latin', LATIN_RANGE]],
  },
  {
    family: 'OpenDyslexic',
    pkg: 'opendyslexic',
    version: '5.3.0',
    subsets: [['latin', null]],
  },
]

export const WEB_FONT_STYLE_ID = 'lumibionic-web-fonts'

function fontFaceCss(font: WebFont): string {
  const rules: string[] = []
  for (const [subset, range] of font.subsets) {
    for (const weight of WEIGHTS) {
      for (const style of STYLES) {
        const file = `${CDN}/${font.pkg}@${font.version}/files/${font.pkg}-${subset}-${weight}-${style}.woff2`
        rules.push(
          `@font-face{font-family:'${font.family}';font-style:${style};font-weight:${weight};font-display:swap;src:url("${file}") format("woff2");${range ? `unicode-range:${range};` : ''}}`
        )
      }
    }
  }
  return rules.join('\n')
}

function stackFamilies(stack: string): string[] {
  return stack
    .split(',')
    .map(part => part.trim().replace(/^["']|["']$/g, '').trim().toLowerCase())
    .filter(Boolean)
}

/** @font-face CSS for every known web font named in a CSS font stack. */
export function webFontCss(stack: string): string {
  const named = new Set(stackFamilies(stack || ''))
  return WEB_FONTS
    .filter(font => named.has(font.family.toLowerCase()))
    .map(fontFaceCss)
    .join('\n')
}

/** Keep one <style> in <head> declaring the faces the current stack needs. */
export function syncWebFonts(doc: Document, stack: string): void {
  const css = webFontCss(stack)
  let style = doc.getElementById(WEB_FONT_STYLE_ID) as HTMLStyleElement | null

  if (!css) {
    style?.remove()
    return
  }

  if (!style) {
    style = doc.createElement('style')
    style.id = WEB_FONT_STYLE_ID
    ;(doc.head || doc.documentElement).appendChild(style)
  }

  if (style.textContent !== css) style.textContent = css
}

export function removeWebFonts(doc: Document): void {
  doc.getElementById(WEB_FONT_STYLE_ID)?.remove()
}
