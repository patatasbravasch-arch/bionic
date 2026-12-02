import { test, expect } from 'bun:test'
import { JSDOM } from 'jsdom'
import { removeWebFonts, syncWebFonts, WEB_FONT_STYLE_ID, webFontCss } from '../src/web-fonts'

test('named picker fonts get real @font-face rules instead of silently falling back', () => {
  for (const [stack, family] of [
    ['"Atkinson Hyperlegible", sans-serif', 'Atkinson Hyperlegible'],
    ['"OpenDyslexic", sans-serif', 'OpenDyslexic'],
    ["system-ui, 'atkinson hyperlegible'", 'Atkinson Hyperlegible'],
  ]) {
    const css = webFontCss(stack)
    expect(css).toContain(`font-family:'${family}'`)
    // Bionic emphasis needs a bold face, not a synthesized one.
    expect(css).toContain('font-weight:700')
    expect(css).toContain('font-weight:400')
    expect(css).toContain('font-style:italic')
    expect(css).toMatch(/https:\/\/cdn\.jsdelivr\.net\/npm\/@fontsource\/[a-z-]+@\d+\.\d+\.\d+\/files\//)
  }
})

test('stacks without a known web font add nothing', () => {
  expect(webFontCss('inherit')).toBe('')
  expect(webFontCss('Georgia, serif')).toBe('')
  expect(webFontCss('')).toBe('')
})

test('sync keeps a single style element, updates it, and removes it when unused', () => {
  const doc = new JSDOM('<!doctype html><html><head></head><body></body></html>').window.document
  syncWebFonts(doc, '"Atkinson Hyperlegible", sans-serif')
  syncWebFonts(doc, '"Atkinson Hyperlegible", sans-serif')
  expect(doc.querySelectorAll(`#${WEB_FONT_STYLE_ID}`).length).toBe(1)

  syncWebFonts(doc, '"OpenDyslexic", sans-serif')
  const css = doc.getElementById(WEB_FONT_STYLE_ID)!.textContent!
  expect(css).toContain('OpenDyslexic')
  expect(css).not.toContain('Atkinson')

  syncWebFonts(doc, 'inherit')
  expect(doc.getElementById(WEB_FONT_STYLE_ID)).toBeNull()

  syncWebFonts(doc, '"OpenDyslexic", sans-serif')
  removeWebFonts(doc)
  expect(doc.getElementById(WEB_FONT_STYLE_ID)).toBeNull()
})
