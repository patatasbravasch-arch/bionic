type InlineFont = { value: string; priority: string }

/**
 * Lumiverse renders HTML islands in a shadow root whose `:host` resets
 * font-size to the unscaled 14px baseline, so prose inside an island
 * ignored the reading text size and looked smaller than prose beside it.
 * Outer-document rules beat `:host`, so make the host inherit the scaled
 * message size; authored px sizes inside the island are left untouched.
 */
export function htmlIslandTextSizeCss(messageSelector: string): string {
  return `${messageSelector} [class*="htmlIsland"] { font-size: inherit !important; }`
}

const originalFonts = new WeakMap<HTMLElement, InlineFont>()

/** Changing the typeface must preserve authored sizes and heading hierarchy. */
export function overrideFontFamily(element: HTMLElement, font: string): void {
  if (!originalFonts.has(element)) {
    originalFonts.set(element, {
      value: element.style.getPropertyValue('font-family'),
      priority: element.style.getPropertyPriority('font-family'),
    })
  }
  element.style.setProperty('font-family', font, 'important')
}

export function restoreFontFamily(element: HTMLElement): void {
  const original = originalFonts.get(element)
  if (!original) return

  if (original.value) {
    element.style.setProperty('font-family', original.value, original.priority)
  } else {
    element.style.removeProperty('font-family')
  }
  originalFonts.delete(element)
}
