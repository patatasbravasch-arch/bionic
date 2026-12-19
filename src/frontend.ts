import { installLorebookOrganizer } from './lorebook-organizer-frontend'
import { bedtimeNight, createBedtimeCompanion, createBedtimeGate, DEFAULT_BEDTIME, DEFAULT_WAKE_TIME, validClockTime } from './bedtime-reminder'
import { normalizeReadingPresets, readingPresetValues, saveReadingPreset } from './reading-presets'
import { htmlIslandTextSizeCss, overrideFontFamily, restoreFontFamily } from './font-override'
import { removeWebFonts, syncWebFonts } from './web-fonts'

const BIONIC_DRAWER_ICON_SVG = `
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
>
  <rect
    x="3"
    y="3"
    width="8"
    height="8"
    rx="2.2"
    fill="currentColor"
  />
  <rect
    x="13"
    y="3"
    width="8"
    height="5"
    rx="2"
    fill="currentColor"
    opacity=".55"
  />
  <rect
    x="13"
    y="10"
    width="8"
    height="11"
    rx="2.2"
    fill="currentColor"
    opacity=".88"
  />
  <rect
    x="3"
    y="13"
    width="8"
    height="8"
    rx="2.2"
    fill="currentColor"
    opacity=".4"
  />
</svg>
`

export function setup(ctx) {
  const MESSAGE_SELECTOR = '[data-component="MessageContent"]'
  const SETTINGS_KEY = 'lumiverse:bionic-style-reading:settings'
  const LEGACY_SETTINGS_KEYS = [
    'lumiverse:bionic-style-reading:v0.42',
    'lumiverse:bionic-style-reading:v0.41',
    'lumiverse:bionic-style-reading:v0.40',
    'lumiverse:bionic-style-reading:v0.39',
    'lumiverse:bionic-style-reading:v0.38',
    'lumiverse:bionic-style-reading:v0.37',
    'lumiverse:bionic-style-reading:v0.36',
    'lumiverse:bionic-style-reading:v0.35',
    'lumiverse:bionic-style-reading:v0.34',
    'lumiverse:bionic-style-reading:v0.33',
    'lumiverse:bionic-style-reading:v0.32',
    'lumiverse:bionic-style-reading:v0.31',
    'lumiverse:bionic-style-reading:v0.30',
    'lumiverse:bionic-style-reading:v0.29',
    'lumiverse:bionic-style-reading:v0.28',
    'lumiverse:bionic-style-reading:v0.27',
    'lumiverse:bionic-style-reading:v0.26',
    'lumiverse:bionic-style-reading:v0.25',
    'lumiverse:bionic-style-reading:v0.24',
    'lumiverse:bionic-style-reading:v0.23',
    'lumiverse:bionic-style-reading:v0.22',
    'lumiverse:bionic-style-reading:v0.21',
    'lumiverse:bionic-style-reading:v0.20',
    'lumiverse:bionic-style-reading:v0.19',
    'lumiverse:bionic-style-reading:v0.18',
    'lumiverse:bionic-style-reading:v0.17',
    'lumiverse:bionic-style-reading:v0.16',
    'lumiverse:bionic-style-reading:v0.15',
    'lumiverse:bionic-style-reading:v0.14',
    'lumiverse:bionic-style-reading:v0.13',
    'lumiverse:bionic-style-reading:v0.12',
    'lumiverse:bionic-style-reading:v0.11',
    'lumiverse:bionic-style-reading:v0.10',
    'lumiverse:bionic-style-reading:v0.9',
    'lumiverse:bionic-style-reading:v0.8',
    'lumiverse:bionic-style-reading:v0.7',
  ]
  const UI_STATE_KEY = 'lumiverse:bionic-style-ui:v0.48'
  const WORD_RE = /\p{L}[\p{L}\p{M}\p{N}'’\-]*/gu

  const TOOLBAR_BUTTONS = [
    { key: 'backHome', label: 'Home', title: 'Back to home', className: 'lb-hide-toolbar-back-home' },
    { key: 'latestMessageTop', label: 'Latest message', title: 'Top of latest message', className: 'lb-hide-toolbar-latest-message-top' },
    { key: 'scrollBottom', label: 'Scroll to bottom', title: 'Scroll to bottom', className: 'lb-hide-toolbar-scroll-bottom' },
    // Lumiverse's floating round arrow above the composer. It is matched
    // only by its data-component, so the alias below never matches a label.
    { key: 'floatingScrollArrow', label: 'Floating ↓ arrow', title: 'Floating scroll arrow', titles: ['\u0000lumibionic-floating-scroll-arrow'], className: 'lb-hide-floating-scroll-arrow' },
    { key: 'autoRegenerate', label: 'Auto regenerate', title: 'Auto regenerate', className: 'lb-hide-toolbar-auto-regenerate' },
    { key: 'regenerate', label: 'Regenerate', title: 'Regenerate', className: 'lb-hide-toolbar-regenerate' },
    { key: 'continue', label: 'Continue', title: 'Continue', className: 'lb-hide-toolbar-continue' },
    { key: 'oneLiner', label: 'Impersonate', title: 'One-liner: Chat history + impersonation nudge only', titles: ['Impersonate', 'One-liner'], className: 'lb-hide-toolbar-one-liner' },
    { key: 'persona', label: 'Persona', title: 'Switch persona for this chat', className: 'lb-hide-toolbar-persona' },
    { key: 'connection', label: 'Connection', title: 'Connection:', titles: ['Connection:', 'Switch connection'], className: 'lb-hide-toolbar-connection' },
    { key: 'alternateFields', label: 'Alternate fields', title: 'Alternate fields', className: 'lb-hide-toolbar-alternate-fields' },
    { key: 'guidedGenerations', label: 'Guided generations', title: 'Guided generations', className: 'lb-hide-toolbar-guided' },
    { key: 'quickReplies', label: 'Quick replies', title: 'Quick replies', className: 'lb-hide-toolbar-quick-replies' },
    { key: 'tools', label: 'Tools', title: 'Tools', className: 'lb-hide-toolbar-tools' },
    { key: 'extras', label: 'Extras', title: 'Extras', className: 'lb-hide-toolbar-extras' },
    { key: 'customizeToolbar', label: 'Customize buttons', title: 'Customize toolbar', titles: ['Customize toolbar', 'Customize composer'], className: 'lb-hide-toolbar-customize' },
    {
      key: 'attachments',
      label: 'Attachments',
      title: 'Attach',
      titles: [
        'attach',
        'attachment',
        'attachments',
        'attach file',
        'attach files',
        'add attachment',
        'add attachments',
        'upload file',
        'upload files'
      ],
      className: 'lb-hide-toolbar-attachments'
    },
  ]

  const DEFAULT_TOOLBAR_HIDDEN = Object.fromEntries(
    TOOLBAR_BUTTONS.map(item => [item.key, false])
  )

  // Where the extension's own jump buttons sit in the composer.
  const JUMP_BUTTON_KEYS = ['latestMessageTop', 'scrollBottom']

  const JUMP_PLACEMENT_OPTIONS = [
    ['toolbar', 'In the toolbar'],
    ['toolbarStart', 'Start of the toolbar'],
    ['send', 'Beside the Send button'],
    ['floating', 'Floating, above the chat bar'],
  ]

  const DEFAULT_JUMP_PLACEMENT = {
    latestMessageTop: 'toolbar',
    scrollBottom: 'toolbar',
  }

  const DEFAULTS = {
    preset: 'custom',
    savedPresets: [],
    bionicEnabled: true,
    density: 'balanced',
    fixation: 35,
    weight: 600,

    fontEnabled: false,
    font: 'inherit',
    customFont: '',

    scopeMessages: true,
    scopeBubble: false,
    scopeComposer: false,
    scopeMenus: false,
    scopeNavigation: false,
    scopeAll: false,

    justifyMessages: false,
    hyphenateMessages: false,
    readingWidth: 'full',
    paragraphSpacing: 0,
    letterSpacing: 0,
    wordSpacing: 0,
    textSize: 100,
    lineHeight: 1.55,

    ffThinkFixEnabled: false,
    ffThinkBoundaryText: '[ 🕰️ Time',
    ffThinkReasoningSide: 'before',
    ffThinkIncludeMarker: false,

    autoRegenerateEnabled: false,
    autoRegenerateTriggerText: '',
    autoRegenerateMaxAttempts: 3,

    bedtimeReminderEnabled: false,
    bedtimeReminderTime: DEFAULT_BEDTIME,
    bedtimeReminderUntil: DEFAULT_WAKE_TIME,
    bedtimeSnoozeMinutes: 15,
    bedtimeSnoozedUntil: 0,
    bedtimeDismissedNight: null,

    settingsPersistenceMode: 'account',

    toolbarSpacing: 4,
    toolbarHidden: { ...DEFAULT_TOOLBAR_HIDDEN },
    jumpPlacement: { ...DEFAULT_JUMP_PLACEMENT },
    jumpFloatGrouped: false,
    jumpFloatOffset: { x: 0, y: 0 },
    nativeArrowOffset: { x: 0, y: 0 },

    // Look of the floating buttons (ours, and Lumiverse's arrow if chosen).
    floatSize: 36,
    floatOpacity: 90,
    floatShape: 'round',
    floatShowWhen: 'always',
    floatStyleNative: true,
    hideNativeWhenOursFloats: true,
  }

  const FLOAT_SHAPE_OPTIONS = [
    ['round', 'Round'],
    ['rounded', 'Rounded square'],
    ['square', 'Square'],
  ]

  const FLOAT_SHOW_OPTIONS = [
    ['always', 'Always'],
    ['scrolledUp', 'Only when scrolled up'],
  ]

  const FONT_OPTIONS = [
    ['inherit', 'Lumiverse default'],
    ['system-ui, sans-serif', 'System Sans'],
    ['Arial, sans-serif', 'Arial'],
    ['Verdana, sans-serif', 'Verdana'],
    ['Tahoma, sans-serif', 'Tahoma'],
    ['"Trebuchet MS", sans-serif', 'Trebuchet MS'],
    ['Georgia, serif', 'Georgia'],
    ['"Times New Roman", serif', 'Times New Roman'],
    ['"Atkinson Hyperlegible", sans-serif', 'Atkinson Hyperlegible'],
    ['"OpenDyslexic", sans-serif', 'OpenDyslexic'],
    ['custom', 'Custom font / CSS stack'],
  ]

  const WIDTH_OPTIONS = [
    ['full', 'Full width'],
    ['55ch', '55 characters — narrow'],
    ['65ch', '65 characters — comfortable'],
    ['75ch', '75 characters — relaxed'],
    ['85ch', '85 characters — wide'],
  ]

  const PRESETS = {
    clean: {
      bionicEnabled: false,
      justifyMessages: false,
      hyphenateMessages: false,
      readingWidth: 'full',
      paragraphSpacing: 0,
      letterSpacing: 0,
      wordSpacing: 0,
      textSize: 100,
      lineHeight: 1.55,
    },
    comfortable: {
      bionicEnabled: false,
      justifyMessages: true,
      hyphenateMessages: true,
      readingWidth: '65ch',
      paragraphSpacing: 0.6,
      letterSpacing: 0.01,
      wordSpacing: 0.02,
      textSize: 105,
      lineHeight: 1.6,
    },
    mobile: {
      bionicEnabled: false,
      justifyMessages: true,
      hyphenateMessages: true,
      readingWidth: 'full',
      paragraphSpacing: 0.5,
      letterSpacing: 0.005,
      wordSpacing: 0.01,
      textSize: 105,
      lineHeight: 1.6,
    },
    bionicLight: {
      bionicEnabled: true,
      density: 'light',
      fixation: 30,
      weight: 600,
      justifyMessages: true,
      hyphenateMessages: true,
      readingWidth: '65ch',
      paragraphSpacing: 0.5,
      letterSpacing: 0.005,
      wordSpacing: 0.01,
      textSize: 100,
      lineHeight: 1.6,
    },
  }

  const BIONIC_SKIP_SELECTOR = [
    'code',
    'pre',
    'kbd',
    'samp',
    'button',
    'textarea',
    'input',
    'select',
    'option',
    'script',
    'style',
    'svg',
    'math',
    'strong',
    'b',
    '[contenteditable="true"]',
    '[data-lumiverse-html-island]',
    '[data-lumibionic-word]',
  ].join(',')

  let loadedFontFace = null
  let loadedFontUrl = null
  let settings = loadSettings()
  let scheduled = false
  let rebuilding = false

  const segmenter =
    typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      : null

  function clamp(value, min, max, fallback) {
    const n = Number(value)
    return Number.isFinite(n)
      ? Math.min(max, Math.max(min, n))
      : fallback
  }

  function loadSettings() {
    try {
      const raw =
        localStorage.getItem(SETTINGS_KEY) ||
        LEGACY_SETTINGS_KEYS
          .map(key => localStorage.getItem(key))
          .find(Boolean) ||
        '{}'

      const saved = JSON.parse(raw)
      const savedPresets = normalizeReadingPresets(saved.savedPresets)

      return {
        ...DEFAULTS,

        preset:
          (['custom', 'clean', 'comfortable', 'mobile', 'bionicLight'].includes(saved.preset)
            || savedPresets.some(preset => saved.preset === `saved:${preset.id}`))
            ? saved.preset
            : 'custom',
        savedPresets,

        bionicEnabled:
          typeof saved.bionicEnabled === 'boolean'
            ? saved.bionicEnabled
            : DEFAULTS.bionicEnabled,

        density:
          ['light', 'balanced', 'full'].includes(saved.density)
            ? saved.density
            : DEFAULTS.density,

        fixation: clamp(saved.fixation, 20, 70, DEFAULTS.fixation),
        weight: clamp(saved.weight, 500, 900, DEFAULTS.weight),

        fontEnabled:
          typeof saved.fontEnabled === 'boolean'
            ? saved.fontEnabled
            : DEFAULTS.fontEnabled,

        font:
          typeof saved.font === 'string'
            ? saved.font
            : DEFAULTS.font,

        customFont:
          typeof saved.customFont === 'string'
            ? saved.customFont
            : DEFAULTS.customFont,

        scopeMessages:
          typeof saved.scopeMessages === 'boolean'
            ? saved.scopeMessages
            : DEFAULTS.scopeMessages,

        scopeBubble:
          typeof saved.scopeBubble === 'boolean'
            ? saved.scopeBubble
            : DEFAULTS.scopeBubble,

        scopeComposer:
          typeof saved.scopeComposer === 'boolean'
            ? saved.scopeComposer
            : DEFAULTS.scopeComposer,

        scopeMenus:
          typeof saved.scopeMenus === 'boolean'
            ? saved.scopeMenus
            : DEFAULTS.scopeMenus,

        scopeNavigation:
          typeof saved.scopeNavigation === 'boolean'
            ? saved.scopeNavigation
            : DEFAULTS.scopeNavigation,

        scopeAll:
          typeof saved.scopeAll === 'boolean'
            ? saved.scopeAll
            : DEFAULTS.scopeAll,

        justifyMessages:
          typeof saved.justifyMessages === 'boolean'
            ? saved.justifyMessages
            : DEFAULTS.justifyMessages,

        hyphenateMessages:
          typeof saved.hyphenateMessages === 'boolean'
            ? saved.hyphenateMessages
            : DEFAULTS.hyphenateMessages,

        readingWidth:
          WIDTH_OPTIONS.some(([value]) => value === saved.readingWidth)
            ? saved.readingWidth
            : DEFAULTS.readingWidth,

        paragraphSpacing: clamp(
          saved.paragraphSpacing,
          0,
          1.5,
          DEFAULTS.paragraphSpacing
        ),

        letterSpacing: clamp(
          saved.letterSpacing,
          -0.03,
          0.12,
          DEFAULTS.letterSpacing
        ),

        wordSpacing: clamp(
          saved.wordSpacing,
          -0.05,
          0.3,
          DEFAULTS.wordSpacing
        ),

        textSize: clamp(saved.textSize, 80, 140, DEFAULTS.textSize),
        lineHeight: clamp(saved.lineHeight, 1.1, 2.2, DEFAULTS.lineHeight),

        ffThinkFixEnabled:
          typeof saved.ffThinkFixEnabled === 'boolean'
            ? saved.ffThinkFixEnabled
            : DEFAULTS.ffThinkFixEnabled,

        ffThinkBoundaryText:
          typeof saved.ffThinkBoundaryText === 'string'
            ? saved.ffThinkBoundaryText
            : DEFAULTS.ffThinkBoundaryText,

        ffThinkReasoningSide:
          ['before', 'after'].includes(saved.ffThinkReasoningSide)
            ? saved.ffThinkReasoningSide
            : DEFAULTS.ffThinkReasoningSide,

        ffThinkIncludeMarker:
          typeof saved.ffThinkIncludeMarker === 'boolean'
            ? saved.ffThinkIncludeMarker
            : DEFAULTS.ffThinkIncludeMarker,

        autoRegenerateEnabled:
          typeof saved.autoRegenerateEnabled === 'boolean'
            ? saved.autoRegenerateEnabled
            : DEFAULTS.autoRegenerateEnabled,

        autoRegenerateTriggerText:
          typeof saved.autoRegenerateTriggerText === 'string'
            ? saved.autoRegenerateTriggerText
            : DEFAULTS.autoRegenerateTriggerText,

        autoRegenerateMaxAttempts: clamp(
          saved.autoRegenerateMaxAttempts,
          1,
          10,
          DEFAULTS.autoRegenerateMaxAttempts
        ),

        bedtimeReminderEnabled: saved.bedtimeReminderEnabled === true,
        bedtimeReminderTime: validClockTime(saved.bedtimeReminderTime)
          ? saved.bedtimeReminderTime : DEFAULT_BEDTIME,
        bedtimeReminderUntil: validClockTime(saved.bedtimeReminderUntil)
          ? saved.bedtimeReminderUntil : DEFAULT_WAKE_TIME,
        bedtimeSnoozeMinutes: Math.round(clamp(saved.bedtimeSnoozeMinutes, 1, 120, 15)),
        bedtimeSnoozedUntil: typeof saved.bedtimeSnoozedUntil === 'number'
          && Number.isFinite(saved.bedtimeSnoozedUntil) && saved.bedtimeSnoozedUntil > 0
          ? saved.bedtimeSnoozedUntil : 0,
        bedtimeDismissedNight: typeof saved.bedtimeDismissedNight === 'string'
          && /^\d{4}-\d{2}-\d{2}$/.test(saved.bedtimeDismissedNight)
          ? saved.bedtimeDismissedNight : null,

        settingsPersistenceMode:
          saved.settingsPersistenceMode === 'browser'
            ? 'browser'
            : 'account',

        toolbarSpacing: clamp(
          saved.toolbarSpacing,
          0,
          16,
          DEFAULTS.toolbarSpacing
        ),

        toolbarHidden: Object.fromEntries(
          TOOLBAR_BUTTONS.map(item => [
            item.key,
            typeof saved.toolbarHidden?.[item.key] === 'boolean'
              ? saved.toolbarHidden[item.key]
              : DEFAULT_TOOLBAR_HIDDEN[item.key],
          ])
        ),

        jumpPlacement: Object.fromEntries(
          JUMP_BUTTON_KEYS.map(key => [
            key,
            JUMP_PLACEMENT_OPTIONS.some(([value]) => value === saved.jumpPlacement?.[key])
              ? saved.jumpPlacement[key]
              : DEFAULT_JUMP_PLACEMENT[key],
          ])
        ),

        jumpFloatGrouped: saved.jumpFloatGrouped === true,

        jumpFloatOffset: {
          x: clamp(saved.jumpFloatOffset?.x, -4000, 4000, 0),
          y: clamp(saved.jumpFloatOffset?.y, -4000, 4000, 0),
        },

        nativeArrowOffset: {
          x: clamp(saved.nativeArrowOffset?.x, -4000, 4000, 0),
          y: clamp(saved.nativeArrowOffset?.y, -4000, 4000, 0),
        },

        floatSize: Math.round(clamp(saved.floatSize, 24, 64, DEFAULTS.floatSize)),
        floatOpacity: Math.round(clamp(saved.floatOpacity, 30, 100, DEFAULTS.floatOpacity)),
        floatShape: FLOAT_SHAPE_OPTIONS.some(([v]) => v === saved.floatShape)
          ? saved.floatShape : DEFAULTS.floatShape,
        floatShowWhen: FLOAT_SHOW_OPTIONS.some(([v]) => v === saved.floatShowWhen)
          ? saved.floatShowWhen : DEFAULTS.floatShowWhen,
        floatStyleNative: typeof saved.floatStyleNative === 'boolean'
          ? saved.floatStyleNative : DEFAULTS.floatStyleNative,
        hideNativeWhenOursFloats: typeof saved.hideNativeWhenOursFloats === 'boolean'
          ? saved.hideNativeWhenOursFloats : DEFAULTS.hideNativeWhenOursFloats,
      }
    } catch {
      return { ...DEFAULTS }
    }
  }

  let applyingAccountSettings = false

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
      )
    } catch {}

    if (
      !applyingAccountSettings &&
      settings.settingsPersistenceMode === 'account'
    ) {
      try {
        ctx.sendToBackend({
          type: 'bionic_settings_save',
          settings,
        })
        if (settingsSaveStatus) {
          settingsSaveStatus.textContent =
            'Settings storage: saving to your Lumiverse account…'
        }
      } catch {
        if (settingsSaveStatus) {
          settingsSaveStatus.textContent =
            'Settings storage: account save failed; browser copy kept.'
        }
      }
    }
  }

  function requestAccountSettings() {
    try {
      ctx.sendToBackend({
        type: 'bionic_settings_load',
      })
      if (settingsSaveStatus) {
        settingsSaveStatus.textContent =
          'Settings storage: loading account-saved settings…'
      }
    } catch {
      bedtimeSettingsReady = true
      if (settingsSaveStatus) {
        settingsSaveStatus.textContent =
          'Settings storage: backend unavailable; browser copy active.'
      }
    }
  }

  function graphemes(value) {
    if (!segmenter) return Array.from(value)

    return Array.from(
      segmenter.segment(value),
      part => part.segment
    )
  }

  function currentFont() {
    if (loadedFontFace) {
      return '"LumibionicCustomFile", sans-serif'
    }

    if (settings.font === 'custom') {
      return settings.customFont.trim() || 'inherit'
    }

    return settings.font || 'inherit'
  }

  function shouldEmphasize(length) {
    if (settings.density === 'light') return length >= 6
    if (settings.density === 'balanced') return length >= 4
    return length >= 2
  }

  function fixationCut(word) {
    const chars = graphemes(word)
    const length = chars.length

    if (!shouldEmphasize(length)) {
      return { chars, cut: 0 }
    }

    let base

    if (length <= 5) base = 1
    else if (length <= 8) base = 2
    else if (length <= 11) base = 3
    else base = 4

    const multiplier = settings.fixation / 35
    let cut = Math.round(base * multiplier)

    cut = Math.max(
      1,
      Math.min(cut, 4, length - 1)
    )

    return { chars, cut }
  }

  const removeStyle = ctx.dom.addStyle(`
    /*
     * Font reach is controlled by classes placed on <html>.
     * The broad rules intentionally use !important so custom themes
     * cannot silently win the font-family cascade.
     */

    html.lb-font-messages ${MESSAGE_SELECTOR},
    html.lb-font-messages ${MESSAGE_SELECTOR} * {
      font-family: var(--lumibionic-font-family, inherit) !important;
    }

    html.lb-font-bubble .lumibionic-bubble-scope,
    html.lb-font-bubble .lumibionic-bubble-scope * {
      font-family: var(--lumibionic-font-family, inherit) !important;
    }

    html.lb-font-composer textarea,
    html.lb-font-composer input,
    html.lb-font-composer [contenteditable="true"],
    html.lb-font-composer form button,
    html.lb-font-composer form button * {
      font-family: var(--lumibionic-font-family, inherit) !important;
    }

    html.lb-font-menus [role="menu"],
    html.lb-font-menus [role="menu"] *,
    html.lb-font-menus [role="menuitem"],
    html.lb-font-menus [role="menuitem"] *,
    html.lb-font-menus [role="listbox"],
    html.lb-font-menus [role="listbox"] *,
    html.lb-font-menus [role="option"],
    html.lb-font-menus [role="option"] *,
    html.lb-font-menus [role="dialog"],
    html.lb-font-menus [role="dialog"] *,
    html.lb-font-menus [data-radix-popper-content-wrapper],
    html.lb-font-menus [data-radix-popper-content-wrapper] *,
    html.lb-font-menus [data-floating-ui-portal],
    html.lb-font-menus [data-floating-ui-portal] * {
      font-family: var(--lumibionic-font-family, inherit) !important;
    }

    html.lb-font-navigation nav,
    html.lb-font-navigation nav *,
    html.lb-font-navigation aside,
    html.lb-font-navigation aside *,
    html.lb-font-navigation header,
    html.lb-font-navigation header *,
    html.lb-font-navigation [role="navigation"],
    html.lb-font-navigation [role="navigation"] *,
    html.lb-font-navigation [role="tablist"],
    html.lb-font-navigation [role="tablist"] *,
    html.lb-font-navigation [role="tab"],
    html.lb-font-navigation [role="tab"] * {
      font-family: var(--lumibionic-font-family, inherit) !important;
    }

    html.lb-font-all body,
    html.lb-font-all body * {
      font-family: var(--lumibionic-font-family, inherit) !important;
    }

    /*
     * Preserve code readability even when "Entire interface" is enabled.
     */
    html.lb-font-messages ${MESSAGE_SELECTOR} code,
    html.lb-font-messages ${MESSAGE_SELECTOR} code *,
    html.lb-font-messages ${MESSAGE_SELECTOR} pre,
    html.lb-font-messages ${MESSAGE_SELECTOR} pre *,
    html.lb-font-bubble .lumibionic-bubble-scope code,
    html.lb-font-bubble .lumibionic-bubble-scope code *,
    html.lb-font-bubble .lumibionic-bubble-scope pre,
    html.lb-font-bubble .lumibionic-bubble-scope pre *,
    html.lb-font-all code,
    html.lb-font-all code *,
    html.lb-font-all pre,
    html.lb-font-all pre *,
    html.lb-font-all kbd,
    html.lb-font-all samp {
      font-family:
        "SF Mono",
        "Fira Code",
        "JetBrains Mono",
        "Menlo",
        "Consolas",
        monospace !important;
    }

    /*
     * Do not let font overrides interfere with SVG icon internals.
     */
    html.lb-font-all svg,
    html.lb-font-all svg * {
      font-family: initial !important;
    }

    ${MESSAGE_SELECTOR} {
      /* Match Lumiverse's native chat baseline; percentages here would
         instead scale the parent UI font and enlarge messages at 100%. */
      font-size: calc(14px * var(--lumiverse-font-scale, 1) * var(--lumibionic-text-scale, 1)) !important;
      line-height: var(--lumibionic-line-height, 1.55) !important;
    }

    ${htmlIslandTextSizeCss(MESSAGE_SELECTOR)}

    ${MESSAGE_SELECTOR}.lumibionic-justify {
      text-align: justify !important;
      text-justify: inter-word;
    }

    ${MESSAGE_SELECTOR}.lumibionic-justify p,
    ${MESSAGE_SELECTOR}.lumibionic-justify li,
    ${MESSAGE_SELECTOR}.lumibionic-justify blockquote {
      text-align: justify !important;
      text-justify: inter-word;
    }

    ${MESSAGE_SELECTOR}.lumibionic-justify pre,
    ${MESSAGE_SELECTOR}.lumibionic-justify code,
    ${MESSAGE_SELECTOR}.lumibionic-justify table,
    ${MESSAGE_SELECTOR}.lumibionic-justify th,
    ${MESSAGE_SELECTOR}.lumibionic-justify td,
    ${MESSAGE_SELECTOR}.lumibionic-justify button {
      text-align: initial !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-hyphens,
    ${MESSAGE_SELECTOR}.lumibionic-hyphens p,
    ${MESSAGE_SELECTOR}.lumibionic-hyphens li,
    ${MESSAGE_SELECTOR}.lumibionic-hyphens blockquote {
      hyphens: auto !important;
      -webkit-hyphens: auto !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-hyphens pre,
    ${MESSAGE_SELECTOR}.lumibionic-hyphens code,
    ${MESSAGE_SELECTOR}.lumibionic-hyphens table {
      hyphens: none !important;
      -webkit-hyphens: none !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-reading-width {
      max-width: var(--lumibionic-reading-width) !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-paragraph-spacing p {
      margin-block-start: 0 !important;
      margin-block-end: var(--lumibionic-paragraph-spacing) !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-paragraph-spacing p:last-child {
      margin-block-end: 0 !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing p,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing li,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing blockquote,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing a,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing span,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing em,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing strong {
      letter-spacing: var(--lumibionic-letter-spacing) !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-word-spacing,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing p,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing li,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing blockquote,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing a,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing span,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing em,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing strong {
      word-spacing: var(--lumibionic-word-spacing) !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing code,
    ${MESSAGE_SELECTOR}.lumibionic-letter-spacing pre {
      letter-spacing: normal !important;
    }

    ${MESSAGE_SELECTOR}.lumibionic-word-spacing code,
    ${MESSAGE_SELECTOR}.lumibionic-word-spacing pre {
      word-spacing: normal !important;
    }

    [data-lumibionic-fix] {
      font-weight: var(--lumibionic-weight, 600) !important;
    }

    /* Jump buttons the user set to "Floating, above the chat bar". */
    [data-lumibionic-jump-float] {
      position: absolute;
      right: calc(12px + var(--lumibionic-float-x, 0px));
      /* Default spot is just above Lumiverse's own arrow, never on it. */
      bottom: calc(var(--lcs-input-safe-zone, 100px) + 56px + var(--lumibionic-float-y, 0px));
      z-index: 32;
      display: flex;
      flex-direction: column;
      gap: 6px;
      pointer-events: none;
    }

    /*
      The buttons sit inside display:contents wrappers, which cannot hold
      touch-action. Put it on the buttons themselves, or a phone treats
      the drag as a page scroll and cancels it after the first move.
    */
    [data-lumibionic-jump-float] .lumibionic-jump-float-btn {
      touch-action: none;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
    }


    /* Grouped: only the folder button shows until it is opened. */
    [data-lumibionic-jump-float][data-grouped="true"]:not([data-open="true"])
    .lumibionic-jump-float-btn:not([data-lumibionic-jump-folder]) {
      display: none !important;
    }

    [data-lumibionic-jump-float][data-open="true"] [data-lumibionic-jump-folder] {
      opacity: 1;
      outline: 2px solid color-mix(in srgb, var(--lumiverse-primary-deep-contrast, #fff) 35%, transparent);
    }

    [data-lumibionic-jump-float] .lumibionic-jump-float-btn {
      pointer-events: auto;
      width: var(--lumibionic-float-size, 36px);
      height: var(--lumibionic-float-size, 36px);
      padding: 0;
      border-radius: var(--lumibionic-float-radius, 50%);
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--lumiverse-primary-deep, rgb(12 12 14));
      border: 1px solid color-mix(in srgb, var(--lumiverse-primary-deep-contrast, #fff) 16%, transparent);
      color: var(--lumiverse-primary-deep-contrast, #fff);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      cursor: pointer;
      opacity: var(--lumibionic-float-opacity, 0.9);
    }

    [data-lumibionic-jump-float] .lumibionic-jump-float-btn:hover {
      opacity: 1;
    }

    [data-lumibionic-jump-float] .lumibionic-jump-float-btn svg {
      width: calc(var(--lumibionic-float-size, 36px) * 0.47);
      height: calc(var(--lumibionic-float-size, 36px) * 0.47);
    }

    /* "Only when scrolled up": hide floating buttons at the latest message. */
    html.lb-float-hide-at-bottom[data-lumibionic-at-bottom] [data-lumibionic-jump-float] {
      display: none !important;
    }

    /* Same look for Lumiverse's own arrow, when chosen. */
    html.lb-float-style-native [data-component="ScrollToBottom"] {
      width: var(--lumibionic-float-size, 36px) !important;
      min-width: var(--lumibionic-float-size, 36px) !important;
      max-width: var(--lumibionic-float-size, 36px) !important;
      height: var(--lumibionic-float-size, 36px) !important;
      min-height: var(--lumibionic-float-size, 36px) !important;
      max-height: var(--lumibionic-float-size, 36px) !important;
      flex-basis: var(--lumibionic-float-size, 36px) !important;
      border-radius: var(--lumibionic-float-radius, 50%) !important;
      opacity: var(--lumibionic-float-opacity, 0.9);
    }

    html.lb-float-style-native [data-component="ScrollToBottom"]:hover {
      opacity: 1;
    }

    html.lb-float-style-native [data-component="ScrollToBottom"] svg {
      width: calc(var(--lumibionic-float-size, 36px) * 0.47);
      height: calc(var(--lumibionic-float-size, 36px) * 0.47);
    }

    /* One arrow only: hide Lumiverse's when our Scroll to bottom floats. */
    html.lb-native-arrow-replaced [data-component="ScrollToBottom"] {
      display: none !important;
    }

    /* Lumiverse's own round arrow, moved by dragging. */
    [data-component="ScrollToBottom"] {
      translate:
        calc(-1 * var(--lumibionic-arrow-x, 0px))
        calc(-1 * var(--lumibionic-arrow-y, 0px));
      touch-action: none;
    }

    html[data-lumibionic-dragging] [data-component="ScrollToBottom"],
    html[data-lumibionic-dragging] .lumibionic-jump-float-btn {
      cursor: grabbing;
    }

    /* Lumiverse's floating scroll-to-bottom arrow above the composer. */
    html.lb-hide-floating-scroll-arrow
    [data-component="ScrollToBottom"] {
      display: none !important;
    }

    /* Chat toolbar visibility — exact title matches requested by the user. */
    html.lb-hide-toolbar-back-home
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Back to home"] {
      display: none !important;
    }

    html.lb-hide-toolbar-regenerate
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Regenerate"] {
      display: none !important;
    }

    html.lb-hide-toolbar-continue
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Continue"] {
      display: none !important;
    }

    html.lb-hide-toolbar-one-liner
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="One-liner: Chat history + impersonation nudge only"] {
      display: none !important;
    }

    html.lb-hide-toolbar-persona
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Switch persona for this chat"] {
      display: none !important;
    }

    html.lb-hide-toolbar-connection
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Connection:"] {
      display: none !important;
    }

    html.lb-hide-toolbar-alternate-fields
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Alternate fields"] {
      display: none !important;
    }

    html.lb-hide-toolbar-guided
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Guided generations"] {
      display: none !important;
    }

    html.lb-hide-toolbar-quick-replies
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Quick replies"] {
      display: none !important;
    }

    html.lb-hide-toolbar-tools
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Tools"] {
      display: none !important;
    }

    html.lb-hide-toolbar-extras
    [data-component="InputArea"] [data-spindle-mount="chat_toolbar"]
    button[title*="Extras"] {
      display: none !important;
    }

    .lumibionic-settings {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .lumibionic-settings [hidden] {
      display: none !important;
    }

    .lb-character-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; }
    .lb-character-row input { flex: 0 0 auto; }
    .lb-character-row span { min-width: 0; overflow-wrap: anywhere; }
    .lb-character-row small { display: block; opacity: .75; }
    #lb-character-cleaner select { width: 100%; }
    #lb-character-cleaner details { margin: 12px 0; padding: 10px; border: 1px solid rgba(127,127,127,.2); border-radius: 8px; }
    #lb-character-cleaner button { margin: 4px 0; }

    .lumibionic-panel-nav {
      position: sticky;
      top: 0;
      z-index: 6;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px;
      padding: 4px;
      border: 1px solid var(--lumi-border, rgba(127,127,127,.22));
      border-radius: 10px;
      background: color-mix(in srgb, var(--lumiverse-bg, #171821) 96%, transparent);
    }

    .lumibionic-panel-nav button {
      padding: 8px 3px !important;
      min-height: 38px;
      border: 0 !important;
      background: transparent !important;
      font-size: 12px !important;
      font-weight: 600 !important;
    }

    .lumibionic-panel-nav button[aria-selected="true"] {
      background: color-mix(in srgb, var(--lumiverse-primary, #7c9bc8) 22%, transparent) !important;
      color: var(--lumiverse-primary, #afc9ec);
    }

    .lumibionic-settings button:focus-visible,
    .lumibionic-settings select:focus-visible,
    .lumibionic-settings input:focus-visible,
    .lumibionic-settings textarea:focus-visible {
      outline: 2px solid var(--lumiverse-primary, #7c9bc8);
      outline-offset: 2px;
    }

    .lumibionic-reset-footer {
      border-top: 1px solid var(--lumi-border, rgba(127,127,127,.22));
      padding-top: 14px;
      display: grid;
      gap: 8px;
    }

    .lumibionic-settings h2 {
      margin: 0;
      font-size: 17px;
    }

    .lumibionic-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-top: 6px;
    }

    .lumibionic-section + .lumibionic-section {
      border-top: 1px solid rgba(127, 127, 127, 0.2);
      padding-top: 10px;
    }

    .lumibionic-group {
      border: 1px solid var(--lumi-border, rgba(127,127,127,.22));
      border-radius: 12px;
      overflow: clip;
      margin: 0;
    }

    .lumibionic-group > summary {
      cursor: pointer;
      user-select: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 14px;
      font-weight: 650;
      list-style: none;
    }

    .lumibionic-group > summary::-webkit-details-marker {
      display: none;
    }

    .lumibionic-group > summary::after {
      content: '▾';
      opacity: .7;
      transform: rotate(-90deg);
      transition: transform 120ms ease;
    }

    .lumibionic-group[open] > summary::after {
      transform: rotate(0deg);
    }

    .lumibionic-group-body {
      padding: 0 12px 12px;
      display: grid;
      gap: 14px;
    }

    .lumibionic-category-root {
      border: 0;
      border-radius: 0;
      overflow: visible;
    }

    .lumibionic-category-root > summary {
      display: none;
    }

    .lumibionic-category-root > .lumibionic-group-body {
      padding: 0;
    }

    .lumibionic-lorebook-list {
      display: grid;
      gap: 10px;
      margin-top: 10px;
    }

    .lumibionic-lorebook-card {
      min-width: 0;
      overflow: hidden;
      border: 1px solid var(--lumi-border, rgba(127,127,127,.24));
      border-radius: 10px;
      padding: 11px;
    }

    .lumibionic-lorebook-card-title {
      font-weight: 800;
      margin-bottom: 8px;
      overflow-wrap: anywhere;
    }

    .lumibionic-lorebook-book {
      min-width: 0;
      padding: 8px 0;
      border-top: 1px solid var(--lumi-border, rgba(127,127,127,.16));
      font-size: 12px;
    }

    .lumibionic-lorebook-book:first-of-type {
      border-top: 0;
    }

    .lumibionic-lorebook-book-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .lumibionic-lorebook-role {
      display: inline-flex;
      align-items: center;
      flex: 0 0 auto;
      padding: 1px 7px;
      border: 1px solid currentColor;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .04em;
      opacity: .86;
    }

    .lumibionic-lorebook-book.is-duplicate .lumibionic-lorebook-role {
      opacity: .62;
    }

    .lumibionic-lorebook-id {
      min-width: 0;
      max-width: 55%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 10px;
      opacity: .58;
    }

    .lumibionic-lorebook-name {
      margin-top: 4px;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .lumibionic-lorebook-meta,
    .lumibionic-lorebook-summary {
      margin-top: 3px;
      font-size: 12px;
      line-height: 1.4;
      opacity: .7;
      overflow-wrap: anywhere;
    }

    .lumibionic-lorebook-summary {
      margin-top: 9px;
    }

    .lumibionic-lorebook-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 9px;
    }

    .lumibionic-status-pill {
      display: inline-flex;
      align-items: center;
      min-height: 24px;
      padding: 2px 9px;
      border: 1px solid currentColor;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
    }

    .lumibionic-section-title {
      font-size: 14px;
      font-weight: 700;
    }


    .lumibionic-section-toggle {
      width: 100% !important;
      padding: 6px 0 !important;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border: 0 !important;
      background: transparent !important;
      text-align: left;
      font-size: 14px;
      font-weight: 700;
    }

    .lumibionic-section-toggle::after {
      content: "▾";
      opacity: 0.62;
      transition: transform 120ms ease;
    }

    .lumibionic-section-toggle[aria-expanded="false"]::after {
      transform: rotate(-90deg);
    }

    .lumibionic-section-body {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .lumibionic-section-body.lumibionic-section-collapsed {
      display: none !important;
    }

    .lumibionic-preview-section {
      position: relative;
      margin: 0;
      padding: 8px 10px !important;
      border-top: 0 !important;
      background: color-mix(in srgb, var(--lumiverse-bg, #080812) 92%, transparent);
      border: 1px solid rgba(255,255,255,.14);
      border-radius: 10px;
    }

    .lumibionic-preview-section.lumibionic-preview-visible {
      position: sticky;
      top: 60px;
      z-index: 5;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 8px 24px rgba(0,0,0,.28);
    }

    .lumibionic-preview-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 0;
    }

    .lumibionic-preview-visible .lumibionic-preview-toolbar { margin-bottom: 8px; }

    .lumibionic-reading-quick {
      padding: 12px;
      border: 1px solid color-mix(in srgb, var(--lumiverse-primary, #7c9bc8) 32%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, var(--lumiverse-primary, #7c9bc8) 7%, transparent);
      display: grid;
      gap: 3px;
    }

    .lumibionic-reading-quick label { font-weight: 700; }

    #lb-preset-status:empty { display: none; }

    .lumibionic-preview-toolbar strong {
      font-size: 13px;
    }

    .lumibionic-preview-toolbar button {
      width: auto !important;
      padding: 6px 9px !important;
      font-size: 12px;
    }

    .lumibionic-ff-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .lumibionic-ff-grid .lumibionic-control {
      min-width: 0;
    }

    .lumibionic-ff-grid input[type="text"] {
      width: 100%;
      box-sizing: border-box;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }

    @media (max-width: 720px) {
      .lumibionic-ff-grid {
        grid-template-columns: 1fr;
      }
    }

    .lumibionic-toolbar-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }

    .lumibionic-toolbar-toggle {
      min-height: 44px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 2px;
      text-align: left;
      border: 1px solid rgba(127, 127, 127, 0.22);
      background: rgba(127, 127, 127, 0.04);
    }

    .lumibionic-toolbar-toggle small {
      opacity: 0.64;
      font-size: 11px;
    }

    .lumibionic-toolbar-toggle[data-hidden="false"] {
      border-color: color-mix(in srgb, var(--lumiverse-primary, #7c9bc8) 55%, transparent);
      background: color-mix(in srgb, var(--lumiverse-primary, #7c9bc8) 12%, transparent);
    }

    .lumibionic-toolbar-toggle[data-hidden="true"] {
      opacity: .65;
    }

    .lumibionic-toolbar-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .lumibionic-toolbar-actions.lumibionic-single-action { grid-template-columns: 1fr; }

    @media (max-width: 440px) {
      .lumibionic-toolbar-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .lumibionic-muted {
      opacity: 0.68;
      font-size: 12px;
      line-height: 1.45;
    }

    .lumibionic-control {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .lumibionic-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .lumibionic-checks {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .lumibionic-check {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 32px;
      font-size: 13px;
    }

    .lumibionic-check input {
      width: auto !important;
      flex: 0 0 auto;
    }

    .lumibionic-control label {
      font-size: 13px;
      font-weight: 600;
    }

    .lumibionic-value {
      min-width: 48px;
      text-align: right;
      opacity: 0.7;
      font-size: 12px;
    }

    .lumibionic-settings input[type="range"],
    .lumibionic-settings select,
    .lumibionic-settings input[type="text"],
    .lumibionic-settings input[type="time"],
    .lumibionic-settings input[type="number"],
    .lumibionic-settings input[type="file"],
    .lumibionic-settings textarea,
    .lumibionic-settings button {
      width: 100%;
      box-sizing: border-box;
    }

    .lumibionic-settings select,
    .lumibionic-settings input[type="text"],
    .lumibionic-settings input[type="time"],
    .lumibionic-settings input[type="number"],
    .lumibionic-settings textarea,
    .lumibionic-settings button {
      padding: 9px 10px;
      border-radius: 8px;
      font: inherit;
      color: inherit;
      border: 1px solid var(--lumi-border, rgba(127,127,127,.22));
      background: rgba(127,127,127,.04);
      min-width: 0;
      min-height: 38px;
    }

    .lumibionic-settings button {
      cursor: pointer;
      white-space: normal;
      overflow-wrap: anywhere;
      font-size: 13px;
      font-weight: 600;
    }

    #lb-bedtime-options { display: grid; gap: 12px; }

    .lumibionic-stepper {
      display: none;
      grid-template-columns: 44px minmax(72px, 1fr) 44px 44px;
      gap: 6px;
      align-items: center;
    }

    .lumibionic-stepper button,
    .lumibionic-stepper input {
      min-height: 44px;
      box-sizing: border-box;
    }

    .lumibionic-stepper button {
      width: auto !important;
      padding: 0 8px !important;
      font-size: 18px;
      line-height: 1;
    }

    .lumibionic-stepper input {
      width: 100% !important;
      padding: 8px !important;
      text-align: center;
      font: inherit;
      font-size: 16px;
      border-radius: 8px;
    }

    .lumibionic-stepper-reset {
      font-size: 16px !important;
    }

    @media (hover: none), (pointer: coarse) {
      .lumibionic-mobile-safe-range {
        display: none !important;
      }

      .lumibionic-stepper {
        display: grid;
      }
    }

    .lumibionic-preview {
      padding: 12px;
      border-radius: 8px;
      background: rgba(127, 127, 127, 0.08);
      font-family: var(--lumibionic-preview-font, inherit) !important;
      font-size: var(--lumibionic-text-size, 100%);
      line-height: var(--lumibionic-line-height, 1.55);
      letter-spacing: var(--lumibionic-preview-letter-spacing, normal);
      word-spacing: var(--lumibionic-preview-word-spacing, normal);
      hyphens: var(--lumibionic-preview-hyphens, manual);
      -webkit-hyphens: var(--lumibionic-preview-hyphens, manual);

      /* Keep live preview useful without taking over the drawer. */
      max-height: min(140px, 20dvh);
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: stable;
    }

    @media (max-width: 720px) {
      .lumibionic-preview {
        max-height: min(110px, 16dvh);
        padding: 10px;
      }
    }

    .lumibionic-preview * {
      font-family: var(--lumibionic-preview-font, inherit) !important;
    }

    .lumibionic-preview.lb-preview-justify {
      text-align: justify;
      text-justify: inter-word;
    }

    .lumibionic-preview p {
      margin: 0 !important;
      padding: 0 !important;
    }

    .lumibionic-preview p + p {
      margin-block-start:
        var(--lumibionic-paragraph-spacing, 0em) !important;
    }


    /*
     * Lumiverse Quick Toolbar customize button.
     * The native button exposes both title and aria-label.
     */
    html.lb-hide-toolbar-customize button[title="Customize toolbar"],
    html.lb-hide-toolbar-customize button[aria-label="Customize toolbar"] {
      display: none !important;
    }

    .lumibionic-hidden {
      display: none !important;
    }

    .lumibionic-file-status {
      font-size: 12px;
      opacity: 0.75;
    }
  `)

  const tab = ctx.ui.registerDrawerTab({
    id: 'bionic-reading',
    iconSvg: BIONIC_DRAWER_ICON_SVG,
    title: 'Lumi Toolkit',
    shortName: 'Lumi Toolkit',
    headerTitle: 'Lumi Toolkit',
    description: 'Reading, toolbar, characters and lorebooks',
    keywords: [
      'bionic',
      'lumi',
      'toolkit',
      'characters',
      'lorebooks',
      'toolbar',
      'reading',
      'font',
      'typography',
      'justify',
      'hyphenation',
      'spacing',
      'accessibility',
    ],
  })

  function processTextNode(node) {
    if (!settings.bionicEnabled) return

    const parent = node.parentElement
    if (!parent) return
    if (parent.closest(BIONIC_SKIP_SELECTOR)) return

    const text = node.nodeValue || ''
    if (!/\p{L}/u.test(text)) return

    const doc = node.ownerDocument
    const fragment = doc.createDocumentFragment()

    let lastIndex = 0
    let changed = false

    for (const match of text.matchAll(WORD_RE)) {
      const word = match[0]
      const index = match.index ?? 0
      const { chars, cut } = fixationCut(word)

      if (!cut) continue

      if (index > lastIndex) {
        fragment.appendChild(
          doc.createTextNode(text.slice(lastIndex, index))
        )
      }

      const wrapper = doc.createElement('span')
      wrapper.setAttribute('data-lumibionic-word', '')

      const fix = doc.createElement('span')
      fix.setAttribute('data-lumibionic-fix', '')
      fix.textContent = chars.slice(0, cut).join('')

      wrapper.appendChild(fix)
      wrapper.appendChild(
        doc.createTextNode(chars.slice(cut).join(''))
      )

      fragment.appendChild(wrapper)

      lastIndex = index + word.length
      changed = true
    }

    if (!changed) return

    if (lastIndex < text.length) {
      fragment.appendChild(
        doc.createTextNode(text.slice(lastIndex))
      )
    }

    node.parentNode?.replaceChild(fragment, node)
  }

  function findMessageShell(content) {
    let node = content.parentElement
    let best = node

    for (let depth = 0; node && depth < 5; depth++) {
      const count = node.querySelectorAll(MESSAGE_SELECTOR).length

      if (count !== 1) break

      best = node
      node = node.parentElement
    }

    return best
  }

  function refreshBubbleScopes() {
    document
      .querySelectorAll('.lumibionic-bubble-scope')
      .forEach(el => {
        el.classList.remove('lumibionic-bubble-scope')
      })

    if (!settings.fontEnabled || !settings.scopeBubble || settings.scopeAll) {
      return
    }

    document
      .querySelectorAll(MESSAGE_SELECTOR)
      .forEach(content => {
        const shell = findMessageShell(content)

        if (shell) {
          shell.classList.add('lumibionic-bubble-scope')
        }
      })
  }

  const LUMIREALM_FONT_LOCK_ATTR =
    'data-lumibionic-font-lock'

  const LUMIREALM_PROSE_SELECTOR = [
    'p',
    'li',
    'blockquote',
    'span',
    'a',
    'em',
    'strong',
    'b',
    'i',
    'u',
    's',
    'mark',
    'small',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'dt',
    'dd',
    'figcaption',
  ].join(',')

  function shouldApplyMessageFontLock() {
    return (
      settings.fontEnabled &&
      (
        settings.scopeAll ||
        settings.scopeMessages
      )
    )
  }

  function isProtectedFontElement(element) {
    return Boolean(
      element.closest(
        'pre, code, kbd, samp, svg, math, ' +
        'button, input, textarea, select, option, ' +
        '[contenteditable="true"]'
      )
    )
  }

  function hasOwnVisibleText(element) {
    return Array.from(
      element.childNodes
    ).some(node => {
      return (
        node.nodeType ===
          Node.TEXT_NODE &&
        Boolean(
          node.textContent?.trim()
        )
      )
    })
  }

  function applyFontLockToRoot(
    root,
    font
  ) {
    if (!root) return

    const targets =
      new Set()

    if (
      root instanceof Element
    ) {
      targets.add(root)
    }

    root
      .querySelectorAll?.(
        LUMIREALM_PROSE_SELECTOR
      )
      .forEach(
        element =>
          targets.add(element)
      )

    if (
      typeof ShadowRoot !== 'undefined' &&
      root instanceof ShadowRoot
    ) {
      root
        .querySelectorAll?.('*')
        .forEach(element => {
          if (
            hasOwnVisibleText(element)
          ) {
            targets.add(element)
          }
        })
    }

    for (const element of targets) {
      if (
        element instanceof Element &&
        isProtectedFontElement(element)
      ) {
        continue
      }

      // Override the family only. Forcing the message size onto every
      // descendant enlarges small text and flattens HTML-island headings.
      overrideFontFamily(element, font)

      element.setAttribute(
        LUMIREALM_FONT_LOCK_ATTR,
        'true'
      )
    }

    root
      .querySelectorAll?.('*')
      .forEach(element => {
        if (element.shadowRoot) {
          applyFontLockToRoot(
            element.shadowRoot,
            font
          )
        }
      })
  }


  function applyLumiRealmFontLock(root) {
    if (
      !root ||
      !shouldApplyMessageFontLock()
    ) {
      return
    }

    applyFontLockToRoot(
      root,
      currentFont()
    )
  }

  function clearFontLocksInRoot(root) {
    if (!root) return

    root
      .querySelectorAll?.(
        `[${LUMIREALM_FONT_LOCK_ATTR}]`
      )
      .forEach(element => {
        restoreFontFamily(element)

        element.removeAttribute(
          LUMIREALM_FONT_LOCK_ATTR
        )
      })

    root
      .querySelectorAll?.('*')
      .forEach(element => {
        if (element.shadowRoot) {
          clearFontLocksInRoot(
            element.shadowRoot
          )
        }
      })
  }

  function clearLumiRealmFontLock(
    root = document
  ) {
    clearFontLocksInRoot(root)
  }

  function processMessage(root) {
    root.classList.toggle(
      'lumibionic-justify',
      settings.justifyMessages
    )

    root.classList.toggle(
      'lumibionic-hyphens',
      settings.hyphenateMessages
    )

    root.classList.toggle(
      'lumibionic-reading-width',
      settings.readingWidth !== 'full'
    )

    root.classList.toggle(
      'lumibionic-paragraph-spacing',
      settings.paragraphSpacing > 0.001
    )

    root.classList.toggle(
      'lumibionic-letter-spacing',
      Math.abs(settings.letterSpacing) > 0.0001
    )

    root.classList.toggle(
      'lumibionic-word-spacing',
      Math.abs(settings.wordSpacing) > 0.0001
    )

    applyLumiRealmFontLock(root)

    if (!settings.bionicEnabled) return

    const walker =
      document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT
      )

    const nodes = []

    while (walker.nextNode()) {
      nodes.push(walker.currentNode)
    }

    for (const node of nodes) {
      processTextNode(node)
    }
  }

  function unwrap(root = document) {
    clearLumiRealmFontLock(root)

    root
      .querySelectorAll('[data-lumibionic-word]')
      .forEach(el => {
        el.replaceWith(
          document.createTextNode(el.textContent || '')
        )
      })

    root
      .querySelectorAll(MESSAGE_SELECTOR)
      .forEach(el => {
        el.classList.remove(
          'lumibionic-justify',
          'lumibionic-hyphens',
          'lumibionic-reading-width',
          'lumibionic-paragraph-spacing',
          'lumibionic-letter-spacing',
          'lumibionic-word-spacing'
        )
        el.normalize()
      })
  }


  const SCROLL_LATEST_BUTTON_ATTR =
    'data-lumibionic-scroll-latest'

  const SCROLL_LATEST_WRAPPER_ATTR =
    'data-lumibionic-scroll-latest-wrapper'

  function latestRenderedMessageTarget() {
    const messages =
      Array.from(
        document.querySelectorAll(
          MESSAGE_SELECTOR
        )
      )

    const content =
      messages[messages.length - 1]

    if (!content) return null

    /*
      Prefer the stable virtual-row wrapper. LumiRealm renders visible
      content inside a shadow root whose height can settle after the outer
      MessageContent first mounts, but data-message-id stays attached to
      the logical message row.
    */
    return (
      content.closest(
        '[data-message-id]'
      ) ||
      content.closest(
        '[data-component="BubbleMessage"], ' +
        '[data-component="MinimalMessage"]'
      ) ||
      content
    )
  }

  function alignLatestMessageTop(
    behavior = 'auto'
  ) {
    const target =
      latestRenderedMessageTarget()

    if (!target) return false

    target.scrollIntoView({
      behavior,
      block: 'start',
      inline: 'nearest',
    })

    return true
  }

  function scrollToLatestMessageTop() {
    const moved =
      alignLatestMessageTop(
        'smooth'
      )

    if (!moved) return false

    /*
      LumiRealm's HTML island lives in an open shadow root. Its content can
      finish styling/measuring after the outer message row has already been
      scrolled. Re-align the SAME logical message row after the short and
      late settle windows used by the font compatibility pass.
    */
    setTimeout(
      () =>
        alignLatestMessageTop(
          'auto'
        ),
      140
    )

    setTimeout(
      () =>
        alignLatestMessageTop(
          'auto'
        ),
      720
    )

    return true
  }


  function getNativeComposerActionBar() {
    /*
      Current Lumiverse staging renders data-spindle-mount="chat_actions"
      as a direct child of ComposerActionBarLive. Its parent is therefore
      the SAME no-wrap mobile toolbar row as Regenerate, Persona, Tools,
      Extras, etc.
    */
    const chatActionsMount =
      document.querySelector(
        '[data-component="InputArea"] ' +
        '[data-spindle-mount="chat_actions"]'
      )

    const actionBar =
      chatActionsMount?.parentElement

    return (
      actionBar &&
      actionBar.closest(
        '[data-component="InputArea"]'
      )
    )
      ? {
          actionBar,
          chatActionsMount,
        }
      : null
  }

  function ensureScrollLatestToolbarButton() {
    const target =
      getNativeComposerActionBar()

    if (!target) {
      return null
    }

    const {
      actionBar,
      chatActionsMount,
    } = target

    // Search the whole page: the wrapper may have moved beside Send
    // or into the floating column.
    let wrapper =
      document.querySelector(
        `[${SCROLL_LATEST_WRAPPER_ATTR}]`
      )

    let button =
      wrapper?.querySelector?.(
        `[${SCROLL_LATEST_BUTTON_ATTR}]`
      ) || null

    if (!wrapper) {
      wrapper =
        document.createElement('span')

      wrapper.setAttribute(
        SCROLL_LATEST_WRAPPER_ATTR,
        'true'
      )

      /*
        display:contents makes the button participate directly in the
        native actionBar flex row without creating another layout box.
      */
      wrapper.style.display =
        'contents'

      actionBar.insertBefore(
        wrapper,
        chatActionsMount
      )
    }

    if (!button) {
      button =
        document.createElement('button')

      button.type = 'button'
      button.setAttribute(
        SCROLL_LATEST_BUTTON_ATTR,
        'true'
      )
      button.setAttribute(
        'title',
        'Top of latest message'
      )
      button.setAttribute(
        'aria-label',
        'Top of latest message'
      )

      button.innerHTML = `
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M5 3h14"></path>
          <path d="m18 13-6-6-6 6"></path>
          <path d="M12 7v14"></path>
        </svg>
      `

      button.addEventListener(
        'click',
        () => {
          const moved =
            scrollToLatestMessageTop()

          if (!moved) {
            button.setAttribute(
              'title',
              'No message found'
            )

            setTimeout(() => {
              button.setAttribute(
                'title',
                'Top of latest message'
              )
            }, 1200)
          }
        }
      )

      wrapper.appendChild(button)
    }

    syncJumpButtonClass(
      button,
      'latestMessageTop',
      actionBar
    )

    return button
  }


  const SCROLL_BOTTOM_BUTTON_ATTR =
    'data-lumibionic-scroll-bottom'

  const SCROLL_BOTTOM_WRAPPER_ATTR =
    'data-lumibionic-scroll-bottom-wrapper'

  // Lumiverse's own scroll-to-bottom event (frontend/src/lib/chatScroll.ts).
  // MessageList listens for it and runs the same smooth scroll as the
  // floating arrow.
  const LUMIVERSE_SCROLL_BOTTOM_EVENT =
    'lumiverse:chat-scroll-bottom'

  function scrollChatToBottom() {
    const list =
      document.querySelector(
        '[data-chat-scroll="true"]'
      )

    if (!list) return false

    window.dispatchEvent(
      new Event(LUMIVERSE_SCROLL_BOTTOM_EVENT)
    )
    return true
  }

  function ensureScrollBottomToolbarButton() {
    const target =
      getNativeComposerActionBar()

    if (!target) return null

    const {
      actionBar,
      chatActionsMount,
    } = target

    // Search the whole page: the wrapper may have moved beside Send
    // or into the floating column.
    let wrapper =
      document.querySelector(
        `[${SCROLL_BOTTOM_WRAPPER_ATTR}]`
      )

    let button =
      wrapper?.querySelector?.(
        `[${SCROLL_BOTTOM_BUTTON_ATTR}]`
      ) || null

    if (!wrapper) {
      wrapper =
        document.createElement('span')

      wrapper.setAttribute(
        SCROLL_BOTTOM_WRAPPER_ATTR,
        'true'
      )
      wrapper.style.display = 'contents'

      // Sit right after "Top of latest message" so the two jumps pair up.
      const latestWrapper =
        actionBar.querySelector(
          `[${SCROLL_LATEST_WRAPPER_ATTR}]`
        )

      actionBar.insertBefore(
        wrapper,
        latestWrapper
          ? latestWrapper.nextSibling
          : chatActionsMount
      )
    }

    if (!button) {
      button =
        document.createElement('button')

      button.type = 'button'
      button.setAttribute(
        SCROLL_BOTTOM_BUTTON_ATTR,
        'true'
      )
      button.setAttribute('title', 'Scroll to bottom')
      button.setAttribute('aria-label', 'Scroll to bottom')

      button.innerHTML = `
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M12 3v14"></path>
          <path d="m6 11 6 6 6-6"></path>
          <path d="M5 21h14"></path>
        </svg>
      `

      button.addEventListener(
        'click',
        () => {
          scrollChatToBottom()
        }
      )

      wrapper.appendChild(button)
    }

    syncJumpButtonClass(
      button,
      'scrollBottom',
      actionBar
    )

    return button
  }

  function jumpPlacementFor(key) {
    const value = settings.jumpPlacement?.[key]
    return JUMP_PLACEMENT_OPTIONS.some(([option]) => option === value)
      ? value
      : DEFAULT_JUMP_PLACEMENT[key]
  }

  function isInjectedButton(candidate) {
    return (
      candidate.hasAttribute(SCROLL_LATEST_BUTTON_ATTR) ||
      candidate.hasAttribute(SCROLL_BOTTOM_BUTTON_ATTR) ||
      candidate.hasAttribute(AUTO_REGENERATE_BUTTON_ATTR)
    )
  }

  /*
    The input row is: tools-left slot, attach button, (mic), text box,
    Send button shell, tools-right slot. Jump buttons placed "beside Send"
    go right before the Send shell.
  */
  function getComposerSendSlot() {
    const toolsRight =
      document.querySelector(
        '[data-component="InputArea"] ' +
        '[data-spindle-mount="chat_input_tools_right"]'
      )

    const row = toolsRight?.parentElement
    if (!row) return null

    let sendShell = toolsRight.previousElementSibling
    while (
      sendShell &&
      (
        sendShell.hasAttribute(SCROLL_LATEST_WRAPPER_ATTR) ||
        sendShell.hasAttribute(SCROLL_BOTTOM_WRAPPER_ATTR)
      )
    ) {
      sendShell = sendShell.previousElementSibling
    }
    if (!sendShell) return null

    const attachButton =
      row.querySelector(
        '[data-spindle-mount="chat_input_tools_left"] + button'
      )

    return { row, sendShell, attachButton }
  }

  /*
    Copy Lumiverse's real button class for the spot the button sits in:
    a composer action button in the toolbar, the attach button beside
    Send. Only write when it differs, so the page observer stays quiet.
  */
  function syncJumpButtonClass(button, key, actionBar) {
    if (jumpPlacementFor(key) === 'floating') {
      if (button.className !== 'lumibionic-jump-float-btn') {
        button.className = 'lumibionic-jump-float-btn'
      }
      return
    }

    let source = null

    if (jumpPlacementFor(key) === 'send') {
      source = getComposerSendSlot()?.attachButton || null
    }

    if (!source && actionBar) {
      source =
        Array.from(
          actionBar.querySelectorAll('button')
        ).find(
          candidate =>
            candidate !== button &&
            !isInjectedButton(candidate)
        ) || null
    }

    if (
      source?.className &&
      button.className !== source.className
    ) {
      button.className = source.className
    }
  }

  /*
    Move the jump-button wrappers to the chosen spots. Buttons that share
    a spot keep the order "Top of latest message", then "Scroll to bottom".
    Nodes move only when they are out of place.
  */
  const JUMP_FLOAT_ATTR = 'data-lumibionic-jump-float'

  /*
    Floating buttons live in a small column next to the chat bar. It sits
    beside Lumiverse's own InputArea, the same place as Lumiverse's
    floating arrow, so it follows the composer's height.
  */
  function getJumpFloatContainer(create) {
    const inputArea =
      document.querySelector('[data-component="InputArea"]')
    const host = inputArea?.parentElement
    if (!host) return null

    let container =
      host.querySelector(`:scope > [${JUMP_FLOAT_ATTR}]`)

    if (!container && create) {
      container = document.createElement('div')
      container.setAttribute(JUMP_FLOAT_ATTR, 'true')
      host.insertBefore(container, inputArea)
    }

    return container
  }

  const JUMP_FOLDER_ATTR = 'data-lumibionic-jump-folder'

  function applyJumpFloatOffset(container) {
    const x = `${Math.round(settings.jumpFloatOffset?.x || 0)}px`
    const y = `${Math.round(settings.jumpFloatOffset?.y || 0)}px`
    if (container.style.getPropertyValue('--lumibionic-float-x') !== x) {
      container.style.setProperty('--lumibionic-float-x', x)
    }
    if (container.style.getPropertyValue('--lumibionic-float-y') !== y) {
      container.style.setProperty('--lumibionic-float-y', y)
    }
  }

  /*
    Drag to move: the floating jump column and Lumiverse's own round
    arrow. Listeners sit on the document, so they keep working when
    Lumiverse removes and re-adds its arrow while you scroll. A press
    that moves less than a few pixels stays a normal click, and a drag
    never also presses the button under it. Offsets are saved as
    distances left of and above the element's default corner.
  */
  const DRAGGABLES = [
    {
      selector: '[data-lumibionic-jump-float] .lumibionic-jump-float-btn',
      key: 'jumpFloatOffset',
      // The whole column moves, so keep the whole column on screen.
      box: element => element.closest('[data-lumibionic-jump-float]') || element,
      apply: () => {
        const container =
          document.querySelector('[data-lumibionic-jump-float]')
        if (container) applyJumpFloatOffset(container)
      },
    },
    {
      selector: '[data-component="ScrollToBottom"]',
      key: 'nativeArrowOffset',
      box: element => element,
      apply: () => applyNativeArrowOffset(),
    },
  ]

  function applyNativeArrowOffset() {
    const root = document.documentElement
    const x = `${Math.round(settings.nativeArrowOffset?.x || 0)}px`
    const y = `${Math.round(settings.nativeArrowOffset?.y || 0)}px`
    if (root.style.getPropertyValue('--lumibionic-arrow-x') !== x) {
      root.style.setProperty('--lumibionic-arrow-x', x)
    }
    if (root.style.getPropertyValue('--lumibionic-arrow-y') !== y) {
      root.style.setProperty('--lumibionic-arrow-y', y)
    }
  }

  let dragInstalled = false
  let dragState = null
  let suppressDragClick = null

  function installDragToMove() {
    if (dragInstalled) return
    dragInstalled = true

    const onDown = event => {
      if (event.button !== 0 || !(event.target instanceof Element)) return
      for (const item of DRAGGABLES) {
        const element = event.target.closest(item.selector)
        if (!element) continue
        const rect = item.box(element).getBoundingClientRect()
        dragState = {
          item,
          element,
          rect,
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          offset: { x: 0, y: 0, ...settings[item.key] },
          moved: false,
        }
        return
      }
    }

    const onMove = event => {
      if (!dragState || event.pointerId !== dragState.id) return
      const dx = event.clientX - dragState.x
      const dy = event.clientY - dragState.y

      if (!dragState.moved) {
        if (Math.hypot(dx, dy) < 6) return
        dragState.moved = true
        document.documentElement.setAttribute('data-lumibionic-dragging', 'true')
        try { dragState.element.setPointerCapture(event.pointerId) } catch {}
      }

      /*
        Anywhere on screen, down to the very corners: keep the element's
        box inside the window with a small margin. Offsets grow to the
        left and up, so the on-screen move is the negative of the change.
      */
      const { rect, offset } = dragState
      const margin = 4
      const clampedDx = Math.min(
        window.innerWidth - margin - rect.right,
        Math.max(margin - rect.left, dx)
      )
      const clampedDy = Math.min(
        window.innerHeight - margin - rect.bottom,
        Math.max(margin - rect.top, dy)
      )

      settings = {
        ...settings,
        [dragState.item.key]: {
          x: offset.x - clampedDx,
          y: offset.y - clampedDy,
        },
      }
      dragState.item.apply()
      event.preventDefault()
    }

    const onUp = event => {
      if (!dragState || event.pointerId !== dragState.id) return
      if (dragState.moved) {
        suppressDragClick = dragState.element
        document.documentElement.removeAttribute('data-lumibionic-dragging')
        saveSettings()
        // Some browsers send no click after a captured drag.
        setTimeout(() => { suppressDragClick = null }, 400)
      }
      dragState = null
    }

    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('pointermove', onMove, true)
    document.addEventListener('pointerup', onUp, true)
    document.addEventListener('pointercancel', onUp, true)

    document.addEventListener('click', event => {
      if (
        suppressDragClick &&
        event.target instanceof Element &&
        suppressDragClick.contains(event.target)
      ) {
        suppressDragClick = null
        event.preventDefault()
        event.stopPropagation()
      }
    }, true)

    dragCleanup = () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('pointermove', onMove, true)
      document.removeEventListener('pointerup', onUp, true)
      document.removeEventListener('pointercancel', onUp, true)
    }
  }

  let dragCleanup = null

  function syncJumpFolder(container) {
    const grouped = Boolean(settings.jumpFloatGrouped)
    let folder = container.querySelector(`:scope > [${JUMP_FOLDER_ATTR}]`)

    if (grouped !== (container.getAttribute('data-grouped') === 'true')) {
      container.setAttribute('data-grouped', String(grouped))
    }

    if (!grouped) {
      folder?.remove()
      if (container.hasAttribute('data-open')) {
        container.removeAttribute('data-open')
      }
      return null
    }

    if (!folder) {
      folder = document.createElement('button')
      folder.type = 'button'
      folder.className = 'lumibionic-jump-float-btn'
      folder.setAttribute(JUMP_FOLDER_ATTR, 'true')
      folder.setAttribute('title', 'Jump buttons')
      folder.setAttribute('aria-label', 'Jump buttons')
      folder.setAttribute('aria-expanded', 'false')
      folder.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
          viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          aria-hidden="true" focusable="false">
          <path d="m7 15 5 5 5-5"></path>
          <path d="m7 9 5-5 5 5"></path>
        </svg>
      `
      folder.addEventListener('click', () => {
        const open = container.getAttribute('data-open') !== 'true'
        container.setAttribute('data-open', String(open))
        folder.setAttribute('aria-expanded', String(open))
      })
      container.appendChild(folder)

      // Close the folder once one of its buttons is used.
      container.addEventListener('click', event => {
        const target = event.target
        if (
          target instanceof Element &&
          !target.closest(`[${JUMP_FOLDER_ATTR}]`) &&
          target.closest('.lumibionic-jump-float-btn')
        ) {
          container.removeAttribute('data-open')
          folder.setAttribute('aria-expanded', 'false')
        }
      })
    }

    return folder
  }

  const FLOAT_RADIUS = { round: '50%', rounded: '28%', square: '6px' }
  const watchedScrollLists = new WeakSet()

  function syncAtBottom(list) {
    const root = document.documentElement
    const atBottom =
      list.scrollHeight - list.scrollTop - list.clientHeight < 300
    if (atBottom !== root.hasAttribute('data-lumibionic-at-bottom')) {
      root.toggleAttribute('data-lumibionic-at-bottom', atBottom)
    }
  }

  function applyFloatLook() {
    const root = document.documentElement
    const setVar = (name, value) => {
      if (root.style.getPropertyValue(name) !== value) {
        root.style.setProperty(name, value)
      }
    }
    setVar('--lumibionic-float-size', `${settings.floatSize}px`)
    setVar('--lumibionic-float-opacity', String(settings.floatOpacity / 100))
    setVar('--lumibionic-float-radius', FLOAT_RADIUS[settings.floatShape] || '50%')

    const toggle = (name, on) => {
      if (root.classList.contains(name) !== on) root.classList.toggle(name, on)
    }
    toggle('lb-float-style-native', Boolean(settings.floatStyleNative))
    toggle('lb-float-hide-at-bottom', settings.floatShowWhen === 'scrolledUp')
    toggle(
      'lb-native-arrow-replaced',
      Boolean(settings.hideNativeWhenOursFloats) &&
        jumpPlacementFor('scrollBottom') === 'floating' &&
        !settings.toolbarHidden?.scrollBottom
    )

    const list = document.querySelector('[data-chat-scroll="true"]')
    if (list) {
      if (!watchedScrollLists.has(list)) {
        watchedScrollLists.add(list)
        list.addEventListener('scroll', () => syncAtBottom(list), { passive: true })
      }
      syncAtBottom(list)
    }
  }

  function placeJumpButtons() {
    installDragToMove()
    applyNativeArrowOffset()
    applyFloatLook()

    const toolbar = getNativeComposerActionBar()
    const sendSlot = getComposerSendSlot()
    const anyFloating =
      JUMP_BUTTON_KEYS.some(key => jumpPlacementFor(key) === 'floating')
    const floatContainer = getJumpFloatContainer(anyFloating)
    let floatFolder = null

    if (floatContainer) {
      applyJumpFloatOffset(floatContainer)
      floatFolder = syncJumpFolder(floatContainer)
    }

    const wrappers = {
      latestMessageTop:
        document.querySelector(`[${SCROLL_LATEST_WRAPPER_ATTR}]`),
      scrollBottom:
        document.querySelector(`[${SCROLL_BOTTOM_WRAPPER_ATTR}]`),
    }

    for (const [placement] of JUMP_PLACEMENT_OPTIONS) {
      const group =
        JUMP_BUTTON_KEYS
          .filter(key => jumpPlacementFor(key) === placement)
          .map(key => wrappers[key])
          .filter(Boolean)

      if (!group.length) continue

      let parent = null
      let anchor = null

      if (placement === 'floating') {
        if (!floatContainer) continue
        parent = floatContainer
        // The folder button stays last, under the buttons it opens.
        anchor = floatFolder
      } else if (placement === 'send') {
        if (!sendSlot) continue
        parent = sendSlot.row
        anchor = sendSlot.sendShell
      } else {
        if (!toolbar) continue
        parent = toolbar.actionBar

        if (placement === 'toolbarStart') {
          anchor = parent.firstChild
          while (anchor && group.includes(anchor)) {
            anchor = anchor.nextSibling
          }
        } else {
          const autoRegenerateWrapper =
            parent.querySelector(
              `:scope > [${AUTO_REGENERATE_WRAPPER_ATTR}]`
            )
          anchor = autoRegenerateWrapper || toolbar.chatActionsMount
        }
      }

      for (let index = group.length - 1; index >= 0; index -= 1) {
        const wrapper = group[index]
        if (
          wrapper.parentNode !== parent ||
          wrapper.nextSibling !== anchor
        ) {
          parent.insertBefore(wrapper, anchor)
        }
        anchor = wrapper
      }
    }

    for (const key of JUMP_BUTTON_KEYS) {
      const button =
        wrappers[key]?.querySelector('button')
      if (button) {
        syncJumpButtonClass(button, key, toolbar?.actionBar)
      }
    }

    if (floatContainer && !anyFloating) {
      floatContainer.remove()
    }
  }

  const AUTO_REGENERATE_BUTTON_ATTR =
    'data-lumibionic-auto-regenerate'

  const AUTO_REGENERATE_WRAPPER_ATTR =
    'data-lumibionic-auto-regenerate-wrapper'

  function autoRegenerateUiState() {
    const trigger =
      settings.autoRegenerateTriggerText
        .trim()

    if (!trigger) {
      return {
        key: 'not-configured',
        label: 'NOT CONFIGURED',
        enabled: false,
      }
    }

    if (!settings.autoRegenerateEnabled) {
      return {
        key: 'off',
        label: 'OFF',
        enabled: false,
      }
    }

    return {
      key: 'armed',
      label: 'ARMED',
      enabled: true,
    }
  }

  function syncAutoRegenerateStatus() {
    const state =
      autoRegenerateUiState()

    if (autoRegenStatus) {
      autoRegenStatus.textContent =
        state.label
      autoRegenStatus.dataset.state =
        state.key
      autoRegenStatus.title =
        state.key === 'armed'
          ? `Watching for: ${settings.autoRegenerateTriggerText.trim()}`
          : (
              state.key === 'not-configured'
                ? 'Set trigger text before enabling Auto Regenerate.'
                : 'Auto Regenerate is disabled.'
            )
    }
  }

  function syncAutoRegenerateToolbarButton(
    button
  ) {
    if (!button) return

    const state =
      autoRegenerateUiState()

    button.setAttribute(
      'aria-pressed',
      String(state.enabled)
    )
    button.setAttribute(
      'title',
      `Auto regenerate: ${state.label}`
    )
    button.setAttribute(
      'aria-label',
      `Auto regenerate: ${state.label}`
    )
    button.dataset.state =
      state.key

    const label =
      button.querySelector(
        '[data-lumibionic-auto-regenerate-label]'
      )

    if (label) {
      label.textContent =
        state.key === 'armed'
          ? '↻A ON'
          : (
              state.key === 'not-configured'
                ? '↻A ?'
                : '↻A OFF'
            )
    }

    syncAutoRegenerateStatus()
  }

  function ensureAutoRegenerateToolbarButton() {
    const target =
      getNativeComposerActionBar()

    if (!target) return null

    const {
      actionBar,
      chatActionsMount,
    } = target

    let wrapper =
      actionBar.querySelector(
        `[${AUTO_REGENERATE_WRAPPER_ATTR}]`
      )

    let button =
      wrapper?.querySelector?.(
        `[${AUTO_REGENERATE_BUTTON_ATTR}]`
      ) || null

    if (!wrapper) {
      wrapper =
        document.createElement('span')

      wrapper.setAttribute(
        AUTO_REGENERATE_WRAPPER_ATTR,
        'true'
      )
      wrapper.style.display = 'contents'

      actionBar.insertBefore(
        wrapper,
        chatActionsMount
      )
    }

    if (!button) {
      button =
        document.createElement('button')

      button.type = 'button'
      button.setAttribute(
        AUTO_REGENERATE_BUTTON_ATTR,
        'true'
      )

      button.innerHTML = `
        <span
          aria-hidden="true"
          data-lumibionic-auto-regenerate-label
          style="font-size:12px;font-weight:700;line-height:1"
        >↻A OFF</span>
      `

      button.addEventListener(
        'click',
        () => {
          const trigger =
            settings.autoRegenerateTriggerText
              .trim()

          settings = {
            ...settings,
            autoRegenerateEnabled:
              trigger
                ? !settings.autoRegenerateEnabled
                : false,
          }

          saveSettings()
          syncControls()
          applyToolbarVisibility()
          syncAutoRegenerateStatus()
        }
      )

      wrapper.appendChild(button)
    }

    const nativeButton =
      Array.from(
        actionBar.querySelectorAll('button')
      ).find(
        candidate =>
          candidate !== button &&
          !candidate.hasAttribute(
            SCROLL_LATEST_BUTTON_ATTR
          ) &&
          !candidate.hasAttribute(
            AUTO_REGENERATE_BUTTON_ATTR
          ) &&
          !candidate.hasAttribute(
            SCROLL_BOTTOM_BUTTON_ATTR
          )
      )

    if (
      nativeButton &&
      nativeButton.className
    ) {
      button.className =
        nativeButton.className
    }

    syncAutoRegenerateToolbarButton(button)
    return button
  }


  function toolbarButtonLabel(button) {
    return [
      button.getAttribute('title') || '',
      button.getAttribute('aria-label') || '',
      button.getAttribute('data-tooltip') || '',
      button.getAttribute('data-title') || '',
    ]
      .filter(Boolean)
      .join(' ')
      .trim()
  }

  function isAttachmentButton(button) {
    if (!button?.matches?.('button')) return false
    if (!button.closest('[data-component="InputArea"]')) return false

    const previous = button.previousElementSibling
    if (
      previous?.matches?.(
        '[data-spindle-mount="chat_input_tools_left"]'
      )
    ) {
      return true
    }

    return Boolean(
      button.querySelector(
        'svg.lucide-paperclip, svg[class*="paperclip"]'
      )
    )
  }

  function toolbarItemForButton(button) {
    // Composer IDs survive translations, mode changes and active-profile labels.
    const actionKeys = {
      home: 'backHome',
      regen: 'regenerate',
      continue: 'continue',
      oneliner: 'oneLiner',
      persona: 'persona',
      connections: 'connection',
      altFields: 'alternateFields',
      guides: 'guidedGenerations',
      quickReplies: 'quickReplies',
      tools: 'tools',
      extras: 'extras',
      'chat.customize-composer': 'customizeToolbar',
    }
    const composerAction = button.closest('[data-composer-action]')
    const actionKey = actionKeys[composerAction?.getAttribute('data-composer-action')]
      || (button.matches('[data-component="ScrollToBottom"]') ? 'floatingScrollArrow' : null)
      || (button.hasAttribute(SCROLL_LATEST_BUTTON_ATTR) ? 'latestMessageTop' : null)
      || (button.hasAttribute(SCROLL_BOTTOM_BUTTON_ATTR) ? 'scrollBottom' : null)
      || (button.hasAttribute(AUTO_REGENERATE_BUTTON_ATTR) ? 'autoRegenerate' : null)
      || (button.getAttribute('data-composer-pinned') === 'customize' ? 'customizeToolbar' : null)

    if (actionKey) {
      return TOOLBAR_BUTTONS.find(item => item.key === actionKey) || null
    }
    if (composerAction) return null

    if (isAttachmentButton(button)) {
      return TOOLBAR_BUTTONS.find(
        item => item.key === 'attachments'
      ) || null
    }

    const label =
      toolbarButtonLabel(button).toLocaleLowerCase()

    if (!label) return null

    return TOOLBAR_BUTTONS.find(item => {
      const aliases =
        Array.isArray(item.titles) && item.titles.length
          ? item.titles
          : [item.title]

      return aliases.some(alias =>
        label.includes(
          String(alias).toLocaleLowerCase()
        )
      )
    }) || null
  }

  function findToolbarButtons() {
    const buttons = new Set()
    const nativeBar = getNativeComposerActionBar()?.actionBar

    nativeBar?.querySelectorAll('button')
      .forEach(button => buttons.add(button))

    document
      .querySelectorAll(
        (nativeBar ? '' : '[data-component="InputArea"] button, ') +
        '[data-spindle-mount="chat_toolbar"] button, ' +
        '[data-component="InputArea"] button:has(svg[class*="paperclip"]), ' +
        '[data-component="InputArea"] [data-spindle-mount="chat_input_tools_left"] + button, ' +
        `[${SCROLL_LATEST_BUTTON_ATTR}], [${SCROLL_BOTTOM_BUTTON_ATTR}], ` +
        '[data-component="QuickToolbar"] button[title="Customize toolbar"], ' +
        '[data-component="QuickToolbar"] button[aria-label="Customize toolbar"]'
      )
      .forEach(button => buttons.add(button))

    return Array.from(buttons)
  }


  function findNativeRegenerateButton() {
    const candidates =
      findToolbarButtons()
        .filter(
          button =>
            !button.hasAttribute(
              AUTO_REGENERATE_BUTTON_ATTR
            ) &&
            toolbarItemForButton(button)?.key ===
              'regenerate'
        )

    return (
      candidates.find(
        button =>
          !button.disabled &&
          button.getClientRects().length > 0
      ) ||
      candidates.find(
        button => !button.disabled
      ) ||
      null
    )
  }

  function clickNativeRegenerate() {
    const button =
      findNativeRegenerateButton()

    if (!button) return false

    button.click()
    return true
  }

  function applyToolbarVisibility() {
    ensureScrollLatestToolbarButton()
    ensureScrollBottomToolbarButton()
    ensureAutoRegenerateToolbarButton()
    placeJumpButtons()

    let matched = 0
    let hidden = 0

    const spacing = clamp(
      settings.toolbarSpacing,
      0,
      16,
      DEFAULTS.toolbarSpacing
    )
    const halfSpacing = spacing / 2

    for (const button of findToolbarButtons()) {
      /*
        Apply the chosen total gap as half-margin on each button.
        Two neighboring buttons therefore produce the requested gap.
        Inline !important intentionally wins over theme CSS.
      */
      button.style.setProperty(
        'margin-inline',
        `${halfSpacing}px`,
        'important'
      )
      button.setAttribute(
        'data-lumibionic-toolbar-spacing',
        String(spacing)
      )

      const item = toolbarItemForButton(button)
      if (!item) {
        // React can reuse a previously hidden node for a different action.
        if (button.hasAttribute('data-lumibionic-toolbar-hidden')) {
          button.style.removeProperty('display')
          button.removeAttribute('data-lumibionic-toolbar-hidden')
        }
        continue
      }

      matched += 1

      const shouldHide =
        Boolean(settings.toolbarHidden?.[item.key])

      if (shouldHide) {
        button.setAttribute(
          'data-lumibionic-toolbar-hidden',
          item.key
        )
        button.style.setProperty(
          'display',
          'none',
          'important'
        )
        hidden += 1
      } else if (
        button.hasAttribute(
          'data-lumibionic-toolbar-hidden'
        )
      ) {
        button.style.removeProperty('display')
        button.removeAttribute(
          'data-lumibionic-toolbar-hidden'
        )
      }
    }

    const status =
      typeof tab !== 'undefined'
        ? tab.root?.querySelector(
            '#lb-toolbar-match-status'
          )
        : null

    if (status) {
      status.textContent =
        matched > 0
          ? `${matched} toolbar buttons detected · ${hidden} hidden`
          : 'No matching toolbar buttons detected on this screen'
    }
  }

  function clearToolbarVisibility() {
    document
      .querySelectorAll(
        '[data-lumibionic-toolbar-hidden], ' +
        '[data-lumibionic-toolbar-spacing]'
      )
      .forEach(button => {
        button.style.removeProperty('display')
        button.style.removeProperty('margin-inline')
        button.removeAttribute(
          'data-lumibionic-toolbar-hidden'
        )
        button.removeAttribute(
          'data-lumibionic-toolbar-spacing'
        )
      })
  }

  function applyRootClasses() {
    const root = document.documentElement

    const enabled = settings.fontEnabled

    root.classList.toggle(
      'lb-font-messages',
      enabled && settings.scopeMessages && !settings.scopeAll
    )

    root.classList.toggle(
      'lb-font-bubble',
      enabled && settings.scopeBubble && !settings.scopeAll
    )

    root.classList.toggle(
      'lb-font-composer',
      enabled && settings.scopeComposer && !settings.scopeAll
    )

    root.classList.toggle(
      'lb-font-menus',
      enabled && settings.scopeMenus && !settings.scopeAll
    )

    root.classList.toggle(
      'lb-font-navigation',
      enabled && settings.scopeNavigation && !settings.scopeAll
    )

    root.classList.toggle(
      'lb-font-all',
      enabled && settings.scopeAll
    )

    for (const item of TOOLBAR_BUTTONS) {
      root.classList.toggle(
        item.className,
        Boolean(settings.toolbarHidden?.[item.key])
      )
    }
  }

  function applyCssSettings() {
    const root = document.documentElement
    const fontFamily = currentFont()

    // Named fonts like Atkinson Hyperlegible are not installed on most
    // devices; declare their web faces so the stack does not fall back.
    syncWebFonts(document, fontFamily)

    clearLumiRealmFontLock()

    root.style.setProperty(
      '--lumibionic-weight',
      String(settings.weight)
    )

    root.style.setProperty(
      '--lumibionic-font-family',
      fontFamily
    )

    root.style.setProperty(
      '--lumibionic-preview-font',
      settings.fontEnabled
        ? fontFamily
        : 'inherit'
    )

    root.style.setProperty(
      '--lumibionic-text-size',
      `${settings.textSize}%`
    )

    root.style.setProperty(
      '--lumibionic-text-scale',
      String(settings.textSize / 100)
    )

    root.style.setProperty(
      '--lumibionic-line-height',
      String(settings.lineHeight)
    )

    root.style.setProperty(
      '--lumibionic-reading-width',
      settings.readingWidth === 'full'
        ? 'none'
        : settings.readingWidth
    )

    root.style.setProperty(
      '--lumibionic-paragraph-spacing',
      `${settings.paragraphSpacing}em`
    )

    root.style.setProperty(
      '--lumibionic-letter-spacing',
      `${settings.letterSpacing}em`
    )

    root.style.setProperty(
      '--lumibionic-word-spacing',
      `${settings.wordSpacing}em`
    )

    root.style.setProperty(
      '--lumibionic-preview-letter-spacing',
      Math.abs(settings.letterSpacing) > 0.0001
        ? `${settings.letterSpacing}em`
        : 'normal'
    )

    root.style.setProperty(
      '--lumibionic-preview-word-spacing',
      Math.abs(settings.wordSpacing) > 0.0001
        ? `${settings.wordSpacing}em`
        : 'normal'
    )

    root.style.setProperty(
      '--lumibionic-preview-hyphens',
      settings.hyphenateMessages
        ? 'auto'
        : 'manual'
    )

    applyRootClasses()
    refreshBubbleScopes()
    applyToolbarVisibility()
  }

  let fontCompatSettleTimer = null
  let fontCompatLateTimer = null

  function reapplyMessageFonts() {
    if (!shouldApplyMessageFontLock()) {
      return
    }

    document
      .querySelectorAll(
        MESSAGE_SELECTOR
      )
      .forEach(
        applyLumiRealmFontLock
      )
  }

  function scheduleFontCompatSettle() {
    if (fontCompatSettleTimer) {
      clearTimeout(
        fontCompatSettleTimer
      )
    }

    if (fontCompatLateTimer) {
      clearTimeout(
        fontCompatLateTimer
      )
    }

    /*
      LumiRealm can replace/render the visible response after Lumiverse's
      first message paint. A quick pass catches the usual replacement,
      and a later pass catches the final post-generation renderer settle.
      Both are debounced, so streaming tokens do not create a polling loop.
    */
    fontCompatSettleTimer =
      setTimeout(() => {
        fontCompatSettleTimer = null
        reapplyMessageFonts()
      }, 100)

    fontCompatLateTimer =
      setTimeout(() => {
        fontCompatLateTimer = null
        reapplyMessageFonts()
      }, 650)
  }

  function processAll() {
    if (rebuilding) return

    document
      .querySelectorAll(MESSAGE_SELECTOR)
      .forEach(processMessage)

    refreshBubbleScopes()
    applyToolbarVisibility()
    scheduleFontCompatSettle()
  }

  function rebuildAll() {
    rebuilding = true
    unwrap()
    rebuilding = false

    applyCssSettings()
    processAll()
  }

  function scheduleProcess() {
    if (scheduled || rebuilding) return

    scheduled = true

    requestAnimationFrame(() => {
      scheduled = false
      processAll()
    })
  }

  function updateSetting(key, value, rebuild = false, markCustom = true) {
    settings = {
      ...settings,
      [key]: value,
      ...(markCustom ? { preset: 'custom' } : {}),
    }

    saveSettings()
    applyCssSettings()
    syncControls()

    if (rebuild) {
      rebuildAll()
    } else {
      processAll()
    }

    renderPreview()
  }

  function updateToolbarSetting(key, hidden) {
    if (!TOOLBAR_BUTTONS.some(item => item.key === key)) return

    settings = {
      ...settings,
      toolbarHidden: {
        ...settings.toolbarHidden,
        [key]: Boolean(hidden),
      },
    }

    saveSettings()
    applyCssSettings()
    syncControls()
  }

  function setAllToolbarHidden(hidden) {
    settings = {
      ...settings,
      toolbarHidden: Object.fromEntries(
        TOOLBAR_BUTTONS.map(item => [item.key, Boolean(hidden)])
      ),
    }

    saveSettings()
    applyCssSettings()
    syncControls()
  }

  function applyPreset(name) {
    if (name === 'custom') {
      settings = { ...settings, preset: 'custom' }
      saveSettings()
      syncControls()
      return
    }

    const savedPreset = settings.savedPresets.find(preset => name === `saved:${preset.id}`)
    const values = PRESETS[name] || (savedPreset && readingPresetValues(savedPreset.values))
    if (!values) return

    settings = {
      ...settings,
      ...values,
      preset: name,
    }

    saveSettings()
    applyCssSettings()
    syncControls()
    presetName.value = savedPreset?.name || ''
    rebuildAll()
    renderPreview()
  }

  tab.root.innerHTML = `
    <div class="lumibionic-settings">

      <div>
        <div class="lumibionic-muted">
          Adjust reading, toolbar controls and your library.
        </div>
      </div>

      <details class="lumibionic-group" data-lumibionic-group="Settings" open>
        <summary>Preferences</summary>
        <div class="lumibionic-group-body">
          <div class="lumibionic-section">
            <div class="lumibionic-section-title">Saving</div>
            <div class="lumibionic-control">
              <label for="lb-settings-persistence">Save settings to</label>
              <select id="lb-settings-persistence">
                <option value="account">Your account</option>
                <option value="browser">This browser only</option>
              </select>
              <div class="lumibionic-muted">
                Account-saved restores your setup after reloads and extension updates.
              </div>
            </div>
            <div class="lumibionic-muted" id="lb-settings-save-status">
              Settings storage: checking…
            </div>
          </div>
        </div>
      </details>

      <details class="lumibionic-group" data-lumibionic-group="Reading & Typography" open>
        <summary>Reading & Typography</summary>
        <div class="lumibionic-group-body">
      <div class="lumibionic-reading-quick">
        <div class="lumibionic-row">
          <label for="lb-bionic-enabled">Bionic Reading</label>
          <input id="lb-bionic-enabled" type="checkbox">
        </div>
        <div class="lumibionic-muted">Bold word beginnings in chat text.</div>
      </div>

      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Reading setups
        </div>

        <div class="lumibionic-control">
          <label for="lb-preset">Choose a setup</label>
          <select id="lb-preset">
            <option value="custom">Current settings</option>
            <optgroup label="Starting points">
              <option value="clean">Clean — minimal changes</option>
              <option value="comfortable">Comfortable — long-form</option>
              <option value="mobile">Mobile — touch-friendly reading</option>
              <option value="bionicLight">Light Bionic Reading</option>
            </optgroup>
            <optgroup label="Your saved setups" id="lb-saved-presets"></optgroup>
          </select>
          <div class="lumibionic-muted">
            Built-ins are starting points; your saved setups are reusable.
          </div>
        </div>

        <div class="lumibionic-toolbar-actions">
          <button type="button" id="lb-preset-new">Save current</button>
          <button type="button" id="lb-preset-delete" disabled>Delete selected</button>
        </div>
        <div class="lumibionic-control lumibionic-hidden" id="lb-preset-save-panel">
          <label for="lb-preset-name">Setup name</label>
          <input id="lb-preset-name" type="text" maxlength="40" placeholder="For example, evening reading">
          <div class="lumibionic-toolbar-actions">
            <button type="button" id="lb-preset-save">Save setup</button>
            <button type="button" id="lb-preset-cancel">Cancel</button>
          </div>
        </div>
        <div class="lumibionic-muted" id="lb-preset-status" role="status" aria-live="polite"></div>

      </div>

      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Bionic details
        </div>

        <div id="lb-bionic-options">

          <div class="lumibionic-control">
            <label for="lb-density">
              Emphasis density
            </label>

            <select id="lb-density">
              <option value="light">
                Light — longer words only
              </option>
              <option value="balanced">
                Balanced — recommended
              </option>
              <option value="full">
                Full — classic effect
              </option>
            </select>
          </div>

          <div class="lumibionic-control">
            <div class="lumibionic-row">
              <label for="lb-fixation">
              Bold portion of each word
              </label>
              <span
                class="lumibionic-value"
                id="lb-fixation-value"
              ></span>
            </div>

            <input
              id="lb-fixation"
              type="range"
              min="20"
              max="70"
              step="5"
            >
          </div>

          <div class="lumibionic-control">
            <div class="lumibionic-row">
              <label for="lb-weight">
                Emphasis weight
              </label>
              <span
                class="lumibionic-value"
                id="lb-weight-value"
              ></span>
            </div>

            <input
              id="lb-weight"
              type="range"
              min="500"
              max="900"
              step="100"
            >
          </div>

        </div>
      </div>

      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Font override
        </div>

        <div class="lumibionic-row">
          <label for="lb-font-enabled">
            Enable font override
          </label>
          <input
            id="lb-font-enabled"
            type="checkbox"
          >
        </div>

        <div id="lb-font-options">

          <div class="lumibionic-control">
            <label for="lb-font">
              Font
            </label>
            <select id="lb-font"></select>
          </div>

          <div
            class="lumibionic-control"
            id="lb-custom-font-wrap"
          >
            <label for="lb-custom-font">
              Custom font name / CSS stack
            </label>

            <input
              id="lb-custom-font"
              type="text"
              spellcheck="false"
              placeholder='"Atkinson Hyperlegible", sans-serif'
            >

            <div class="lumibionic-muted">
              Use a font installed on this device,
              or enter a normal CSS font-family stack.
            </div>
          </div>

          <div class="lumibionic-control">
            <label for="lb-font-file">
              Load a local font file
            </label>

            <input
              id="lb-font-file"
              type="file"
              accept=".woff,.woff2,.ttf,.otf,font/woff,font/woff2,font/ttf,font/otf"
            >

            <div
              class="lumibionic-file-status"
              id="lb-font-file-status"
            >
              Optional. The selected file lasts until
              the Lumiverse tab is refreshed.
            </div>
          </div>

          <button
            type="button"
            id="lb-clear-font-file"
          >
            Remove loaded font
          </button>

          <div class="lumibionic-control">
            <label>Apply font to</label>

            <div class="lumibionic-checks">

              <label class="lumibionic-check">
                <input id="lb-scope-messages" type="checkbox">
                <span>Message text</span>
              </label>

              <label class="lumibionic-check">
                <input id="lb-scope-bubble" type="checkbox">
                <span>Message bubble, names & controls</span>
              </label>

              <label class="lumibionic-check">
                <input id="lb-scope-composer" type="checkbox">
                <span>Composer & text inputs</span>
              </label>

              <label class="lumibionic-check">
                <input id="lb-scope-menus" type="checkbox">
                <span>Menus, popovers & dialogs</span>
              </label>

              <label class="lumibionic-check">
                <input id="lb-scope-navigation" type="checkbox">
                <span>Navigation, tabs & panels</span>
              </label>

              <label class="lumibionic-check">
                <input id="lb-scope-all" type="checkbox">
                <span><strong>Entire Lumiverse interface</strong></span>
              </label>

            </div>

            <div class="lumibionic-muted">
              “Entire interface” takes priority over the
              individual reach checkboxes. Code blocks remain monospace.
            </div>
          </div>

        </div>
      </div>

      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Long-form reading
        </div>

        <label class="lumibionic-check">
          <input id="lb-justify" type="checkbox">
          <span>Justify message prose</span>
        </label>

        <label class="lumibionic-check">
          <input id="lb-hyphens" type="checkbox">
          <span>Automatic hyphenation</span>
        </label>

        <div class="lumibionic-muted">
          Hyphenation depends on browser support and the
          language information available on the page.
        </div>

        <div class="lumibionic-control">
          <label for="lb-reading-width">Reading width</label>
          <select id="lb-reading-width"></select>
          <div class="lumibionic-muted">
            Limits long lines. “ch” is roughly one character wide.
          </div>
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-paragraph-spacing">Paragraph spacing</label>
            <span class="lumibionic-value" id="lb-paragraph-spacing-value"></span>
          </div>
          <input id="lb-paragraph-spacing" type="range" min="0" max="1.5" step="0.1">
          <div class="lumibionic-muted">0 uses the theme default.</div>
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-letter-spacing">Letter spacing</label>
            <span class="lumibionic-value" id="lb-letter-spacing-value"></span>
          </div>
          <input id="lb-letter-spacing" type="range" min="-0.03" max="0.12" step="0.005">
          <div class="lumibionic-muted">0 uses normal theme spacing.</div>
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-word-spacing">Word spacing</label>
            <span class="lumibionic-value" id="lb-word-spacing-value"></span>
          </div>
          <input id="lb-word-spacing" type="range" min="-0.05" max="0.3" step="0.01">
          <div class="lumibionic-muted">Useful when justified text feels too cramped or airy.</div>
        </div>

      </div>

      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Message typography
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-size">Message text size</label>
            <span class="lumibionic-value" id="lb-size-value"></span>
          </div>
          <input id="lb-size" type="range" min="80" max="140" step="1">
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-line">Message line spacing</label>
            <span class="lumibionic-value" id="lb-line-value"></span>
          </div>
          <input id="lb-line" type="range" min="1.1" max="2.2" step="0.05">
        </div>

      </div>
        </div>
      </details>

      <details class="lumibionic-group" data-lumibionic-group="FF5 Thinking Fix">
        <summary>Reasoning repair</summary>
        <div class="lumibionic-group-body">
      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          FF think fix
        </div>

        <label class="lumibionic-check">
          <input id="lb-ff-think-fix" type="checkbox">
          <span>Repair reasoning automatically</span>
        </label>

        <div class="lumibionic-muted">
          After the AI finishes, the extension edits the saved assistant
          message using Lumiverse's native reasoning field. Choose whether the
          text before or after the first boundary marker becomes the collapsible
          reasoning block.
        </div>

        <div class="lumibionic-control">
          <label for="lb-ff-boundary-text">RP boundary marker</label>
          <input
            id="lb-ff-boundary-text"
            type="text"
            spellcheck="false"
          >
        </div>

        <div class="lumibionic-control">
          <label for="lb-ff-reasoning-side">Move into native reasoning</label>
          <select id="lb-ff-reasoning-side">
            <option value="before">Text before the marker</option>
            <option value="after">Text after the marker</option>
          </select>
        </div>

        <label class="lumibionic-check">
          <input id="lb-ff-include-marker" type="checkbox">
          <span>Include the marker text in reasoning</span>
        </label>

        <div class="lumibionic-muted">
          Off: the marker stays visible in the normal message.
          On: the marker moves into the reasoning box with the selected side.
        </div>

        <div class="lumibionic-toolbar-actions">
          <button type="button" id="lb-ff-run-now">
            Repair latest reply
          </button>
          <button type="button" id="lb-ff-reset-pattern">
            Reset boundary marker
          </button>
        </div>

        <div class="lumibionic-muted">
          Manual run ignores the automatic toggle and repairs the latest
          assistant message in the currently open chat. Default boundary:
          <code>[ 🕰️ Time</code>. The fix uses Lumiverse's native
          reasoning field instead of inserting
          <code>&lt;think&gt;</code> tags.
        </div>

        <div class="lumibionic-muted" id="lb-ff-backend-status">
          FF backend bundle: checking…
        </div>

        <div class="lumibionic-muted" id="lb-ff-think-status">
          Waiting for the next completed AI reply.
        </div>

      </div>
        </div>
      </details>

      <details class="lumibionic-group" data-lumibionic-group="Automation">
        <summary>Auto regenerate</summary>
        <div class="lumibionic-group-body">
      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Auto regenerate
        </div>

        <label class="lumibionic-check">
          <input id="lb-auto-regen-enabled" type="checkbox">
          <span>Automatically regenerate matching AI replies</span>
        </label>

        <div class="lumibionic-control">
          <label for="lb-auto-regen-trigger">Trigger text</label>
          <textarea
            id="lb-auto-regen-trigger"
            rows="3"
            spellcheck="false"
            placeholder="If a completed AI reply contains this text, regenerate it"
          ></textarea>
          <div class="lumibionic-muted">
            Matching is case-insensitive and checks the completed generation text,
            including replies displayed through LumiRealm.
          </div>
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-auto-regen-max">Retry limit per reply</label>
            <span class="lumibionic-value" id="lb-auto-regen-max-value"></span>
          </div>
          <input id="lb-auto-regen-max" type="range" min="1" max="10" step="1">
        </div>

        <div class="lumibionic-muted">
          The ↻A chat-toolbar button turns the automation on or off.
          It uses Lumiverse's native Regenerate action and stops at the retry limit.
        </div>

        <div>
          <span class="lumibionic-status-pill" id="lb-auto-regen-status">OFF</span>
        </div>

      </div>
        </div>
      </details>

      <details class="lumibionic-group" data-lumibionic-group="Bedtime reminder">
        <summary>Bedtime reminder</summary>
        <div class="lumibionic-group-body">
          <div class="lumibionic-section">
            <label class="lumibionic-check">
              <input id="lb-bedtime-enabled" type="checkbox">
              <span>Let the sleepy bunny remind me to rest</span>
            </label>
            <div id="lb-bedtime-options">
              <div class="lumibionic-control">
                <label for="lb-bedtime-time">Bedtime</label>
                <input id="lb-bedtime-time" type="time">
              </div>
              <div class="lumibionic-control">
                <label for="lb-bedtime-until">End bedtime hours</label>
                <input id="lb-bedtime-until" type="time">
              </div>
              <div class="lumibionic-control">
                <label for="lb-bedtime-snooze">Snooze for (minutes)</label>
                <input id="lb-bedtime-snooze" type="number" min="1" max="120" step="1">
              </div>
            </div>
            <div class="lumibionic-muted" id="lb-bedtime-status">
              The bunny stays until you choose Snooze or Leave. Uses this device’s clock.
            </div>
          </div>
        </div>
      </details>

      <details
        class="lumibionic-group"
        data-lumibionic-group="Lorebook Organizer"
      >
        <summary>Library</summary>

        <div class="lumibionic-group-body">
          <div class="lumibionic-section">
            <div class="lb-organizer-summary">
              <div class="lb-organizer-brand">
                <div class="lb-organizer-brand-copy">
                  <strong>Characters &amp; lorebooks</strong>
                  <small>
                    Create bot folders by author or tags, review character duplicates,
                    and clean up lorebooks with reference checks.
                  </small>
                </div>
              </div>

              <div
                class="lb-organizer-summary-stats"
                id="lb-lore-organizer-summary"
              >
                Not scanned yet.
              </div>

              <div class="lumibionic-toolbar-actions">
                <button
                  type="button"
                  id="lb-lore-organizer-open"
                >
                  Open library
                </button>

                <button
                  type="button"
                  id="lb-lore-organizer-rescan" hidden
                >
                  Scan
                </button>
              </div>
            </div>
          </div>
        </div>
      </details>

      <details class="lumibionic-group" data-lumibionic-group="Chat Toolbar">
        <summary>Chat Toolbar</summary>
        <div class="lumibionic-group-body">
      <div class="lumibionic-section">

        <div class="lumibionic-section-title">
          Chat toolbar
        </div>

        <div class="lumibionic-muted">
          Tap a button to hide or show it in the chat toolbar.
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-toolbar-spacing">Button spacing</label>
            <span class="lumibionic-value" id="lb-toolbar-spacing-value"></span>
          </div>
          <input
            id="lb-toolbar-spacing"
            type="range"
            min="0"
            max="16"
            step="1"
          >
          <div class="lumibionic-muted">
            Total space between neighboring toolbar buttons. 0px packs them together.
          </div>
        </div>

<div class="lumibionic-toolbar-grid" id="lb-toolbar-grid"></div>

        <div class="lumibionic-control">
          <label for="lb-place-latest">Top of latest message: position</label>
          <select id="lb-place-latest"></select>
        </div>

        <div class="lumibionic-control">
          <label for="lb-place-bottom">Scroll to bottom: position</label>
          <select id="lb-place-bottom"></select>
          <div class="lumibionic-muted">
            Choose where each jump button sits. Hide one with its tile above.
          </div>
        </div>

        <label class="lumibionic-check">
          <input id="lb-float-grouped" type="checkbox">
          <span>Fold floating buttons into one button</span>
        </label>

        <div class="lumibionic-toolbar-actions lumibionic-single-action">
          <button type="button" id="lb-float-reset">Move floating buttons back to their corner</button>
        </div>

        <div class="lumibionic-section-title">
          Floating buttons look
        </div>

        <label class="lumibionic-check">
          <input id="lb-float-replace-native" type="checkbox">
          <span>Use only my Scroll to bottom when it floats (hide Lumiverse's arrow)</span>
        </label>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-float-size">Size</label>
            <span class="lumibionic-value" id="lb-float-size-value"></span>
          </div>
          <input id="lb-float-size" type="range" min="24" max="64" step="2">
        </div>

        <div class="lumibionic-control">
          <div class="lumibionic-row">
            <label for="lb-float-opacity">Opacity</label>
            <span class="lumibionic-value" id="lb-float-opacity-value"></span>
          </div>
          <input id="lb-float-opacity" type="range" min="30" max="100" step="5">
        </div>

        <div class="lumibionic-control">
          <label for="lb-float-shape">Shape</label>
          <select id="lb-float-shape"></select>
        </div>

        <div class="lumibionic-control">
          <label for="lb-float-show">Show floating buttons</label>
          <select id="lb-float-show"></select>
        </div>

        <label class="lumibionic-check">
          <input id="lb-float-style-native" type="checkbox">
          <span>Give Lumiverse's own arrow the same look</span>
        </label>

        <div class="lumibionic-muted">
          Drag any floating button to move it, including Lumiverse's own
          round ↓ arrow (it only appears once you scroll up). Spots are saved.
        </div>

        <div class="lumibionic-toolbar-actions">
          <button type="button" id="lb-toolbar-hide-all">Hide all</button>
          <button type="button" id="lb-toolbar-show-all">Show all</button>
        </div>

        <div class="lumibionic-muted" id="lb-toolbar-match-status">
          Checking Lumiverse toolbar…
        </div>

        <div class="lumibionic-muted">
          If a shown button is missing, check Lumiverse's own toolbar settings.
        </div>

      </div>
        </div>
      </details>



      <div class="lumibionic-section">
        <div class="lumibionic-control">
          <label>Preview</label>
          <div
            class="lumibionic-preview"
            id="lb-preview"
          ></div>
        </div>
      </div>

      <div class="lumibionic-reset-footer" data-lumibionic-category="tools">
        <div class="lumibionic-muted">Restore reading, font, toolbar and automation settings.</div>
      <button
        type="button"
        id="lb-reset"
      >
        Restore defaults
      </button>
      </div>

    </div>
  `

  const $ = selector =>
    tab.root.querySelector(selector)

  const lorebookOrganizerCleanup =
    installLorebookOrganizer(
      ctx,
      tab.root
    )

  const preset = $('#lb-preset')
  const savedPresetGroup = $('#lb-saved-presets')
  const presetNew = $('#lb-preset-new')
  const presetSavePanel = $('#lb-preset-save-panel')
  const presetName = $('#lb-preset-name')
  const presetSave = $('#lb-preset-save')
  const presetCancel = $('#lb-preset-cancel')
  const presetDelete = $('#lb-preset-delete')
  const presetStatus = $('#lb-preset-status')
  presetName.value = settings.savedPresets.find(saved => settings.preset === `saved:${saved.id}`)?.name || ''
  function showPresetSavePanel(open) {
    presetSavePanel.classList.toggle('lumibionic-hidden', !open)
    presetNew.setAttribute('aria-expanded', String(open))
    if (open) presetName.focus()
  }
  const bionicEnabled = $('#lb-bionic-enabled')
  const bionicOptions = $('#lb-bionic-options')
  const bionicDetailsSection = bionicOptions.closest('.lumibionic-section')
  const density = $('#lb-density')
  const fixation = $('#lb-fixation')
  const fixationValue = $('#lb-fixation-value')
  const weight = $('#lb-weight')
  const weightValue = $('#lb-weight-value')

  const fontEnabled = $('#lb-font-enabled')
  const fontOptions = $('#lb-font-options')
  const font = $('#lb-font')
  const customFontWrap = $('#lb-custom-font-wrap')
  const customFont = $('#lb-custom-font')
  const fontFile = $('#lb-font-file')
  const fontFileStatus = $('#lb-font-file-status')
  const clearFontFile = $('#lb-clear-font-file')

  const scopeMessages = $('#lb-scope-messages')
  const scopeBubble = $('#lb-scope-bubble')
  const scopeComposer = $('#lb-scope-composer')
  const scopeMenus = $('#lb-scope-menus')
  const scopeNavigation = $('#lb-scope-navigation')
  const scopeAll = $('#lb-scope-all')

  const justify = $('#lb-justify')
  const hyphens = $('#lb-hyphens')
  const readingWidth = $('#lb-reading-width')
  const paragraphSpacing = $('#lb-paragraph-spacing')
  const paragraphSpacingValue = $('#lb-paragraph-spacing-value')
  const letterSpacing = $('#lb-letter-spacing')
  const letterSpacingValue = $('#lb-letter-spacing-value')
  const wordSpacing = $('#lb-word-spacing')
  const wordSpacingValue = $('#lb-word-spacing-value')
  const size = $('#lb-size')
  const sizeValue = $('#lb-size-value')
  const line = $('#lb-line')
  const lineValue = $('#lb-line-value')

  const ffThinkFix = $('#lb-ff-think-fix')
  const ffThinkBoundaryText = $('#lb-ff-boundary-text')
  const ffThinkReasoningSide = $('#lb-ff-reasoning-side')
  const ffThinkIncludeMarker = $('#lb-ff-include-marker')
  const ffThinkRunNow = $('#lb-ff-run-now')
  const ffThinkResetPattern = $('#lb-ff-reset-pattern')
  const ffThinkBackendStatus = $('#lb-ff-backend-status')
  const ffThinkStatus = $('#lb-ff-think-status')

  const autoRegenEnabled = $('#lb-auto-regen-enabled')
  const autoRegenTrigger = $('#lb-auto-regen-trigger')
  const autoRegenMax = $('#lb-auto-regen-max')
  const autoRegenMaxValue = $('#lb-auto-regen-max-value')
  const autoRegenStatus = $('#lb-auto-regen-status')
  const bedtimeEnabled = $('#lb-bedtime-enabled')
  const bedtimeTime = $('#lb-bedtime-time')
  const bedtimeUntil = $('#lb-bedtime-until')
  const bedtimeSnooze = $('#lb-bedtime-snooze')
  const bedtimeOptions = $('#lb-bedtime-options')
  const bedtimeStatus = $('#lb-bedtime-status')
  const settingsPersistence = $('#lb-settings-persistence')
  const settingsSaveStatus = $('#lb-settings-save-status')
  const loreScan = $('#lb-lore-scan')
  const loreCleanExact = $('#lb-lore-clean-exact')
  const loreStatus = $('#lb-lore-status')
  const loreUnlinked = $('#lb-lore-unlinked')
  const loreResults = $('#lb-lore-results')

  const preview = $('#lb-preview')
  const reset = $('#lb-reset')

  const toolbarSpacing = $('#lb-toolbar-spacing')
  const toolbarSpacingValue = $('#lb-toolbar-spacing-value')
  const toolbarGrid = $('#lb-toolbar-grid')
  const toolbarHideAll = $('#lb-toolbar-hide-all')
  const toolbarShowAll = $('#lb-toolbar-show-all')

  if (toolbarGrid) {
    toolbarGrid.replaceChildren()

    for (const item of TOOLBAR_BUTTONS) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'lumibionic-toolbar-toggle'
      button.dataset.toolbarKey = item.key

      const label = document.createElement('span')
      label.textContent = item.label

      const state = document.createElement('small')
      state.textContent = 'Shown'

      button.append(label, state)
      toolbarGrid.appendChild(button)
    }
  }

  const toolbarToggleButtons = Array.from(
    tab.root.querySelectorAll('[data-toolbar-key]')
  )

  for (const [value, label] of FONT_OPTIONS) {
    const option = document.createElement('option')
    option.value = value
    option.textContent = label
    font.appendChild(option)
  }

  for (const [value, label] of WIDTH_OPTIONS) {
    const option = document.createElement('option')
    option.value = value
    option.textContent = label
    readingWidth.appendChild(option)
  }

  const jumpPlacementSelects = {
    latestMessageTop: $('#lb-place-latest'),
    scrollBottom: $('#lb-place-bottom'),
  }

  const floatGrouped = $('#lb-float-grouped')
  const floatReset = $('#lb-float-reset')

  floatGrouped?.addEventListener('change', () => {
    settings = { ...settings, jumpFloatGrouped: floatGrouped.checked }
    saveSettings()
    syncControls()
    applyToolbarVisibility()
  })

  const floatLookControls = {
    replaceNative: $('#lb-float-replace-native'),
    size: $('#lb-float-size'),
    sizeValue: $('#lb-float-size-value'),
    opacity: $('#lb-float-opacity'),
    opacityValue: $('#lb-float-opacity-value'),
    shape: $('#lb-float-shape'),
    show: $('#lb-float-show'),
    styleNative: $('#lb-float-style-native'),
  }

  for (const [select, options] of [
    [floatLookControls.shape, FLOAT_SHAPE_OPTIONS],
    [floatLookControls.show, FLOAT_SHOW_OPTIONS],
  ]) {
    for (const [value, label] of options) {
      const option = document.createElement('option')
      option.value = value
      option.textContent = label
      select?.appendChild(option)
    }
  }

  function updateFloatLook(patch) {
    settings = { ...settings, ...patch }
    saveSettings()
    syncControls()
    applyToolbarVisibility()
  }

  floatLookControls.replaceNative?.addEventListener('change', () =>
    updateFloatLook({ hideNativeWhenOursFloats: floatLookControls.replaceNative.checked }))
  floatLookControls.size?.addEventListener('input', () =>
    updateFloatLook({ floatSize: Number(floatLookControls.size.value) }))
  floatLookControls.opacity?.addEventListener('input', () =>
    updateFloatLook({ floatOpacity: Number(floatLookControls.opacity.value) }))
  floatLookControls.shape?.addEventListener('change', () =>
    updateFloatLook({ floatShape: floatLookControls.shape.value }))
  floatLookControls.show?.addEventListener('change', () =>
    updateFloatLook({ floatShowWhen: floatLookControls.show.value }))
  floatLookControls.styleNative?.addEventListener('change', () =>
    updateFloatLook({ floatStyleNative: floatLookControls.styleNative.checked }))

  floatReset?.addEventListener('click', () => {
    settings = {
      ...settings,
      jumpFloatOffset: { x: 0, y: 0 },
      nativeArrowOffset: { x: 0, y: 0 },
    }
    saveSettings()
    applyToolbarVisibility()
  })

  for (const [key, select] of Object.entries(jumpPlacementSelects)) {
    if (!select) continue

    for (const [value, label] of JUMP_PLACEMENT_OPTIONS) {
      const option = document.createElement('option')
      option.value = value
      option.textContent = label
      select.appendChild(option)
    }

    select.addEventListener('change', () => {
      settings = {
        ...settings,
        jumpPlacement: {
          ...settings.jumpPlacement,
          [key]: select.value,
        },
      }
      saveSettings()
      syncControls()
      applyToolbarVisibility()
    })
  }

  function loadUiState() {
    try {
      const saved = JSON.parse(localStorage.getItem(UI_STATE_KEY) || '{}')
      return {
        activeCategory: ['reading', 'toolbar', 'library', 'tools'].includes(saved.activeCategory)
          ? saved.activeCategory : ['lorebooks', 'characters'].includes(saved.activeCategory) ? 'library' : 'reading',
        previewVisible:
          typeof saved.previewVisible === 'boolean'
            ? saved.previewVisible
            : true,
        sections:
          saved.sections && typeof saved.sections === 'object'
            ? saved.sections
            : {},
      }
    } catch {
      return { activeCategory: 'reading', previewVisible: true, sections: {} }
    }
  }

  let uiState = loadUiState()

  try {
    const previewMigrationKey =
      `${UI_STATE_KEY}:preview-sticky-v0486`

    if (
      localStorage.getItem(previewMigrationKey) !== '1'
    ) {
      uiState = {
        ...uiState,
        previewVisible: true,
      }

      localStorage.setItem(
        UI_STATE_KEY,
        JSON.stringify(uiState)
      )

      localStorage.setItem(
        previewMigrationKey,
        '1'
      )
    }
  } catch {}

  try {
    const compactReadingKey = `${UI_STATE_KEY}:compact-reading-v04831`
    if (localStorage.getItem(compactReadingKey) !== '1') {
      uiState = { ...uiState, previewVisible: false, sections: {} }
      localStorage.setItem(UI_STATE_KEY, JSON.stringify(uiState))
      localStorage.setItem(compactReadingKey, '1')
    }
  } catch {}

  function saveUiState() {
    try {
      localStorage.setItem(UI_STATE_KEY, JSON.stringify(uiState))
    } catch {}
  }

  function sectionKey(title) {
    return title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  function setupCollapsibleUi() {
    const settingsRoot = tab.root.querySelector('.lumibionic-settings')
    if (!settingsRoot) return

    const previewSection = preview.closest('.lumibionic-section')
    const headingBlock = settingsRoot.firstElementChild
    const categories = [
      ['reading', 'Reading'],
      ['toolbar', 'Toolbar'],
      ['library', 'Library'],
      ['tools', 'Tools'],
    ]
    const groupCategories = {
      'Reading & Typography': 'reading',
      'Chat Toolbar': 'toolbar',
      'Lorebook Organizer': 'library',
      Settings: 'tools',
      'FF5 Thinking Fix': 'tools',
      Automation: 'tools',
      'Bedtime reminder': 'tools',
    }
    const textSection = settingsRoot.querySelector('#lb-size')?.closest('.lumibionic-section')
    const bionicSection = settingsRoot.querySelector('#lb-bionic-options')?.closest('.lumibionic-section')
    if (textSection && bionicSection) bionicSection.before(textSection)
    settingsRoot.querySelectorAll('.lumibionic-group').forEach(group => {
      const category = groupCategories[group.getAttribute('data-lumibionic-group')]
      group.dataset.lumibionicCategory = category
      if (category !== 'tools') {
        group.classList.add('lumibionic-category-root')
        group.open = true
      }
    })
    const preferencesGroup = settingsRoot.querySelector('[data-lumibionic-group="Settings"]')
    const automationGroup = settingsRoot.querySelector('[data-lumibionic-group="Automation"]')
    if (preferencesGroup && automationGroup) {
      automationGroup.insertAdjacentElement('afterend', preferencesGroup)
    }
    const navigation = document.createElement('div')
    navigation.className = 'lumibionic-panel-nav'
    navigation.setAttribute('role', 'tablist')
    navigation.setAttribute('aria-label', 'Lumi Toolkit settings')
    navigation.innerHTML = categories.map(([key, label]) => `
      <button type="button" role="tab" data-panel-category="${key}">${label}</button>
    `).join('')
    let syncPreviewVisibility = () => {}

    if (previewSection && headingBlock) {
      previewSection.classList.add('lumibionic-preview-section')
      headingBlock.insertAdjacentElement('afterend', previewSection)

      const toolbar = document.createElement('div')
      toolbar.className = 'lumibionic-preview-toolbar'
      toolbar.innerHTML = `
        <strong>Live preview</strong>
        <button type="button" id="lb-toggle-preview"></button>
      `
      previewSection.insertBefore(toolbar, previewSection.firstChild)

      const previewControl = preview.closest('.lumibionic-control')
      const previewLabel = previewControl?.querySelector('label')
      if (previewLabel) previewLabel.remove()

      const previewToggle = toolbar.querySelector('#lb-toggle-preview')

      syncPreviewVisibility = () => {
        previewSection.hidden = uiState.activeCategory !== 'reading'
        previewSection.classList.toggle(
          'lumibionic-preview-visible',
          uiState.previewVisible
        )
        if (previewControl) {
          previewControl.classList.toggle(
            'lumibionic-hidden',
            !uiState.previewVisible
          )
        }
        if (previewToggle) {
          previewToggle.textContent = uiState.previewVisible
            ? 'Hide preview'
            : 'Show preview'
          previewToggle.setAttribute(
            'aria-expanded',
            String(uiState.previewVisible)
          )
        }
      }

      previewToggle?.addEventListener('click', () => {
        uiState = {
          ...uiState,
          previewVisible: !uiState.previewVisible,
        }
        saveUiState()
        syncPreviewVisibility()
      })

      syncPreviewVisibility()
    }

    if (headingBlock) headingBlock.insertAdjacentElement('afterend', navigation)

    const sectionNames = {
      'Bionic details': 'Bionic details',
      'Font override': 'Font',
      'Long-form reading': 'Layout',
      'Message typography': 'Text size & spacing',
    }

    tab.root
      .querySelectorAll('.lumibionic-section')
      .forEach(section => {
        if (section.classList.contains('lumibionic-preview-section')) return

        const title = section.querySelector(':scope > .lumibionic-section-title')
        if (!title) return

        if (section.closest('.lumibionic-group')?.dataset.lumibionicCategory !== 'reading'
          || title.textContent.trim() === 'Reading setups') {
          title.remove()
          return
        }

        const key = sectionKey(title.textContent || 'section')
        const body = document.createElement('div')
        body.className = 'lumibionic-section-body'

        const children = Array.from(section.children)
        for (const child of children) {
          if (child !== title) body.appendChild(child)
        }

        const toggle = document.createElement('button')
        toggle.type = 'button'
        toggle.className = 'lumibionic-section-toggle'
        toggle.textContent = sectionNames[title.textContent.trim()] || title.textContent.trim()

        title.replaceWith(toggle)
        section.appendChild(body)

        const savedExpanded = uiState.sections[key]
        const initialExpanded =
          typeof savedExpanded === 'boolean'
            ? savedExpanded
            : false

        const setExpanded = (expanded, persist = true) => {
          body.classList.toggle(
            'lumibionic-section-collapsed',
            !expanded
          )
          toggle.setAttribute('aria-expanded', String(expanded))

          if (persist) {
            uiState = {
              ...uiState,
              sections: {
                ...uiState.sections,
                [key]: expanded,
              },
            }
            saveUiState()
          }
        }

        toggle.addEventListener('click', () => {
          setExpanded(toggle.getAttribute('aria-expanded') !== 'true')
        })

        setExpanded(initialExpanded, false)
      })

    const selectCategory = (category, persist = true) => {
      uiState = { ...uiState, activeCategory: category }
      settingsRoot.querySelectorAll('[data-lumibionic-category]').forEach(group => {
        group.hidden = group.dataset.lumibionicCategory !== category
      })
      navigation.querySelectorAll('[data-panel-category]').forEach(button => {
        const active = button.dataset.panelCategory === category
        button.setAttribute('aria-selected', String(active))
        button.tabIndex = active ? 0 : -1
      })
      syncPreviewVisibility()
      if (persist) {
        saveUiState()
        // Return to the start of the selected view in the drawer's scroll area.
        let scroller = settingsRoot.parentElement
        while (scroller && scroller !== document.body) {
          if (/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) {
            scroller.scrollTop = 0
            break
          }
          scroller = scroller.parentElement
        }
      }
    }
    navigation.addEventListener('click', event => {
      const button = event.target.closest('[data-panel-category]')
      if (button) selectCategory(button.dataset.panelCategory)
    })
    navigation.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      const buttons = Array.from(navigation.querySelectorAll('[data-panel-category]'))
      const current = buttons.indexOf(document.activeElement)
      if (current < 0) return
      event.preventDefault()
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
        : (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
      selectCategory(buttons[next].dataset.panelCategory)
      buttons[next].focus()
    })
    selectCategory(uiState.activeCategory, false)
  }

  setupCollapsibleUi()

  function formatEm(value, digits = 2) {
    if (Math.abs(value) < 0.0001) return 'Theme'
    return `${Number(value).toFixed(digits)}em`
  }

  function syncReadingSetups() {
    savedPresetGroup.replaceChildren()
    for (const saved of settings.savedPresets) {
      const option = document.createElement('option')
      option.value = `saved:${saved.id}`
      option.textContent = saved.name
      savedPresetGroup.append(option)
    }
    preset.value = settings.preset || 'custom'
    if (preset.value !== settings.preset) preset.value = 'custom'
    const canDelete = settings.savedPresets.some(saved => preset.value === `saved:${saved.id}`)
    presetDelete.disabled = !canDelete
    presetDelete.classList.toggle('lumibionic-hidden', !canDelete)
    presetNew.parentElement.classList.toggle('lumibionic-single-action', !canDelete)
    const name = presetName.value.trim().toLocaleLowerCase()
    const exists = settings.savedPresets.some(saved => saved.name.toLocaleLowerCase() === name)
    presetSave.textContent = exists ? 'Update saved setup' : 'Save current setup'
  }

  function syncControls() {
    syncReadingSetups()
    bionicEnabled.checked = settings.bionicEnabled

    bionicOptions.classList.toggle(
      'lumibionic-hidden',
      !settings.bionicEnabled
    )
    bionicDetailsSection.classList.toggle('lumibionic-hidden', !settings.bionicEnabled)

    density.value = settings.density
    fixation.value = String(settings.fixation)
    fixationValue.textContent = `${settings.fixation}%`

    weight.value = String(settings.weight)
    weightValue.textContent = String(settings.weight)

    fontEnabled.checked = settings.fontEnabled

    fontOptions.classList.toggle(
      'lumibionic-hidden',
      !settings.fontEnabled
    )

    font.value = settings.font
    customFont.value = settings.customFont

    customFontWrap.classList.toggle(
      'lumibionic-hidden',
      settings.font !== 'custom'
    )

    scopeMessages.checked = settings.scopeMessages
    scopeBubble.checked = settings.scopeBubble
    scopeComposer.checked = settings.scopeComposer
    scopeMenus.checked = settings.scopeMenus
    scopeNavigation.checked = settings.scopeNavigation
    scopeAll.checked = settings.scopeAll

    const individualScopes = [
      scopeMessages,
      scopeBubble,
      scopeComposer,
      scopeMenus,
      scopeNavigation,
    ]

    for (const input of individualScopes) {
      input.disabled = settings.scopeAll
    }

    justify.checked = settings.justifyMessages
    hyphens.checked = settings.hyphenateMessages
    readingWidth.value = settings.readingWidth

    for (const [key, select] of Object.entries(jumpPlacementSelects)) {
      if (select) select.value = jumpPlacementFor(key)
    }

    if (floatGrouped) floatGrouped.checked = Boolean(settings.jumpFloatGrouped)

    {
      const c = floatLookControls
      if (c.replaceNative) c.replaceNative.checked = Boolean(settings.hideNativeWhenOursFloats)
      if (c.size) c.size.value = String(settings.floatSize)
      if (c.sizeValue) c.sizeValue.textContent = `${settings.floatSize}px`
      if (c.opacity) c.opacity.value = String(settings.floatOpacity)
      if (c.opacityValue) c.opacityValue.textContent = `${settings.floatOpacity}%`
      if (c.shape) c.shape.value = settings.floatShape
      if (c.show) c.show.value = settings.floatShowWhen
      if (c.styleNative) c.styleNative.checked = Boolean(settings.floatStyleNative)
    }

    paragraphSpacing.value = String(settings.paragraphSpacing)
    paragraphSpacingValue.textContent = formatEm(settings.paragraphSpacing, 1)

    letterSpacing.value = String(settings.letterSpacing)
    letterSpacingValue.textContent = formatEm(settings.letterSpacing, 3)

    wordSpacing.value = String(settings.wordSpacing)
    wordSpacingValue.textContent = formatEm(settings.wordSpacing, 2)

    size.value = String(settings.textSize)
    sizeValue.textContent = `${settings.textSize}%`

    line.value = String(settings.lineHeight)
    lineValue.textContent = settings.lineHeight.toFixed(2)

    ffThinkFix.checked = settings.ffThinkFixEnabled
    ffThinkBoundaryText.value = settings.ffThinkBoundaryText
    ffThinkReasoningSide.value = settings.ffThinkReasoningSide
    ffThinkIncludeMarker.checked = settings.ffThinkIncludeMarker

    autoRegenEnabled.checked = settings.autoRegenerateEnabled
    autoRegenTrigger.value = settings.autoRegenerateTriggerText
    autoRegenMax.value = String(settings.autoRegenerateMaxAttempts)
    autoRegenMaxValue.textContent = String(settings.autoRegenerateMaxAttempts)
    bedtimeEnabled.checked = settings.bedtimeReminderEnabled
    bedtimeTime.value = settings.bedtimeReminderTime
    bedtimeUntil.value = settings.bedtimeReminderUntil
    bedtimeSnooze.value = String(settings.bedtimeSnoozeMinutes)
    bedtimeOptions.classList.toggle('lumibionic-hidden', !settings.bedtimeReminderEnabled)
    bedtimeStatus.textContent = settings.bedtimeReminderEnabled
      ? settings.bedtimeReminderTime === settings.bedtimeReminderUntil
        ? 'Choose different bedtime and stop times.'
        : 'The bunny stays until you choose Snooze or Leave. Snooze uses the minutes above; Leave dismisses it for tonight.'
      : 'Off until you enable it.'
    settingsPersistence.value = settings.settingsPersistenceMode
    syncAutoRegenerateStatus()

    toolbarSpacing.value = String(settings.toolbarSpacing)
    toolbarSpacingValue.textContent = `${settings.toolbarSpacing}px`

    for (const button of toolbarToggleButtons) {
      const key = button.dataset.toolbarKey
      const hidden = Boolean(settings.toolbarHidden?.[key])
      button.dataset.hidden = String(hidden)
      button.setAttribute('aria-pressed', String(hidden))
      button.setAttribute('aria-label', `${TOOLBAR_BUTTONS.find(item => item.key === key)?.label}: ${hidden ? 'hidden; click to show' : 'shown; click to hide'}`)

      const state = button.querySelector('small')
      if (state) state.textContent = hidden ? 'Hidden' : 'Shown'
    }

    for (const sync of mobileStepperSyncers) sync()
  }

  const mobileStepperSyncers = []

  function createMobileStepper(range, key, { rebuild = false, resetValue = DEFAULTS[key] } = {}) {
    if (!range) return

    range.classList.add('lumibionic-mobile-safe-range')

    const min = Number(range.min)
    const max = Number(range.max)
    const step = Number(range.step) || 1
    const stepText = String(range.step || '1')
    const decimals = stepText.includes('.') ? stepText.split('.')[1].length : 0

    const wrap = document.createElement('div')
    wrap.className = 'lumibionic-stepper'

    const minus = document.createElement('button')
    minus.type = 'button'
    minus.textContent = '−'
    minus.setAttribute('aria-label', `Decrease ${key}`)

    const exact = document.createElement('input')
    exact.type = 'number'
    exact.inputMode = 'decimal'
    exact.min = String(min)
    exact.max = String(max)
    exact.step = String(step)
    exact.setAttribute('aria-label', `Exact ${key} value`)

    const plus = document.createElement('button')
    plus.type = 'button'
    plus.textContent = '+'
    plus.setAttribute('aria-label', `Increase ${key}`)

    const resetOne = document.createElement('button')
    resetOne.type = 'button'
    resetOne.textContent = '↶'
    resetOne.className = 'lumibionic-stepper-reset'
    resetOne.setAttribute('aria-label', `Reset ${key}`)

    wrap.append(minus, exact, plus, resetOne)
    range.insertAdjacentElement('afterend', wrap)

    function normalized(raw) {
      let value = Number(raw)
      if (!Number.isFinite(value)) value = Number(settings[key])
      value = Math.min(max, Math.max(min, value))
      value = min + Math.round((value - min) / step) * step
      return Number(value.toFixed(decimals))
    }

    function commit(raw) {
      const value = normalized(raw)
      exact.value = String(value)
      updateSetting(key, value, rebuild)
    }

    minus.addEventListener('click', () => commit(Number(settings[key]) - step))
    plus.addEventListener('click', () => commit(Number(settings[key]) + step))
    exact.addEventListener('change', () => commit(exact.value))
    exact.addEventListener('keydown', event => {
      if (event.key === 'Enter') exact.blur()
    })
    resetOne.addEventListener('click', () => commit(resetValue))

    mobileStepperSyncers.push(() => {
      exact.value = String(settings[key])
    })
  }

  createMobileStepper(fixation, 'fixation', { rebuild: true, resetValue: DEFAULTS.fixation })
  createMobileStepper(weight, 'weight', { resetValue: DEFAULTS.weight })
  createMobileStepper(paragraphSpacing, 'paragraphSpacing', { resetValue: DEFAULTS.paragraphSpacing })
  createMobileStepper(letterSpacing, 'letterSpacing', { resetValue: DEFAULTS.letterSpacing })
  createMobileStepper(wordSpacing, 'wordSpacing', { resetValue: DEFAULTS.wordSpacing })
  createMobileStepper(size, 'textSize', { resetValue: DEFAULTS.textSize })
  createMobileStepper(line, 'lineHeight', { resetValue: DEFAULTS.lineHeight })
  createMobileStepper(autoRegenMax, 'autoRegenerateMaxAttempts', { resetValue: DEFAULTS.autoRegenerateMaxAttempts })
  createMobileStepper(toolbarSpacing, 'toolbarSpacing', { resetValue: DEFAULTS.toolbarSpacing })

  function renderPreview() {
    preview.replaceChildren()

    preview.classList.toggle(
      'lb-preview-justify',
      settings.justifyMessages
    )

    preview.style.maxWidth =
      settings.readingWidth === 'full'
        ? ''
        : settings.readingWidth

    const samples = [
      'A dry chuckle escaped him as he leaned toward the doorway. This line is long enough to judge justification and word spacing.',
      'She glanced toward the rain-dark window. Adjust paragraph spacing to see this second paragraph move closer or farther away.'
    ]

    for (const sampleText of samples) {
      const paragraph = document.createElement('p')
      const sample = document.createTextNode(sampleText)

      paragraph.appendChild(sample)
      preview.appendChild(paragraph)

      if (settings.bionicEnabled) {
        processTextNode(sample)
      }
    }
  }

  async function loadLocalFont(file) {
    if (!file) return

    unloadLocalFont(false)

    try {
      const url = URL.createObjectURL(file)

      const face =
        new FontFace(
          'LumibionicCustomFile',
          `url("${url}")`
        )

      await face.load()
      document.fonts.add(face)

      loadedFontFace = face
      loadedFontUrl = url

      fontFileStatus.textContent =
        `Using local font: ${file.name}`

      settings.fontEnabled = true

      saveSettings()
      applyCssSettings()
      syncControls()
      processAll()
      renderPreview()

    } catch (error) {
      fontFileStatus.textContent =
        'Could not load that font file.'

      console.error(
        '[Reading & Fonts] Font load failed:',
        error
      )
    }
  }

  function unloadLocalFont(refresh = true) {
    if (loadedFontFace && document.fonts) {
      try {
        document.fonts.delete(loadedFontFace)
      } catch {}
    }

    if (loadedFontUrl) {
      URL.revokeObjectURL(loadedFontUrl)
    }

    loadedFontFace = null
    loadedFontUrl = null

    if (fontFile) {
      fontFile.value = ''
    }

    if (fontFileStatus) {
      fontFileStatus.textContent =
        'No local font file loaded.'
    }

    if (refresh) {
      applyCssSettings()
      processAll()
      renderPreview()
    }
  }

  toolbarGrid?.addEventListener('click', event => {
    const button = event.target.closest('[data-toolbar-key]')
    if (!button || !toolbarGrid.contains(button)) return

    const key = button.dataset.toolbarKey
    updateToolbarSetting(
      key,
      !Boolean(settings.toolbarHidden?.[key])
    )
  })

  toolbarHideAll?.addEventListener(
    'click',
    () => setAllToolbarHidden(true)
  )

  toolbarShowAll?.addEventListener(
    'click',
    () => setAllToolbarHidden(false)
  )



  preset.addEventListener(
    'change',
    () => {
      showPresetSavePanel(false)
      applyPreset(preset.value)
    }
  )
  presetNew.addEventListener('click', () => showPresetSavePanel(true))
  presetCancel.addEventListener('click', () => showPresetSavePanel(false))
  presetName.addEventListener('keydown', event => {
    if (event.key === 'Enter') presetSave.click()
    if (event.key === 'Escape') showPresetSavePanel(false)
  })
  presetName.addEventListener('input', syncReadingSetups)
  let savedPresetNonce = 0
  presetSave.addEventListener('click', () => {
    try {
      const result = saveReadingPreset(
        settings.savedPresets,
        presetName.value,
        settings,
        () => `${Date.now().toString(36)}-${(++savedPresetNonce).toString(36)}`,
      )
      const updated = settings.savedPresets.some(saved => saved.id === result.preset.id)
      settings = {
        ...settings,
        savedPresets: result.presets,
        preset: `saved:${result.preset.id}`,
      }
      saveSettings()
      syncControls()
      showPresetSavePanel(false)
      presetStatus.textContent = `${updated ? 'Updated' : 'Saved'} “${result.preset.name}”.`
    } catch (error) {
      presetStatus.textContent = error instanceof Error ? error.message : 'Could not save this setup.'
    }
  })
  presetDelete.addEventListener('click', () => {
    const selected = settings.savedPresets.find(saved => preset.value === `saved:${saved.id}`)
    if (!selected || !window.confirm(`Delete the saved setup “${selected.name}”?`)) return
    settings = {
      ...settings,
      preset: 'custom',
      savedPresets: settings.savedPresets.filter(saved => saved.id !== selected.id),
    }
    presetName.value = ''
    saveSettings()
    syncControls()
    presetStatus.textContent = `Deleted “${selected.name}”. Your current reading settings stay in place.`
  })

  bionicEnabled.addEventListener(
    'change',
    () => updateSetting(
      'bionicEnabled',
      bionicEnabled.checked,
      true
    )
  )

  density.addEventListener(
    'change',
    () => updateSetting(
      'density',
      density.value,
      true
    )
  )

  fixation.addEventListener(
    'input',
    () => updateSetting(
      'fixation',
      Number(fixation.value),
      true
    )
  )

  weight.addEventListener(
    'input',
    () => updateSetting(
      'weight',
      Number(weight.value)
    )
  )

  fontEnabled.addEventListener(
    'change',
    () => updateSetting(
      'fontEnabled',
      fontEnabled.checked
    )
  )

  font.addEventListener(
    'change',
    () => updateSetting(
      'font',
      font.value
    )
  )

  customFont.addEventListener(
    'input',
    () => updateSetting(
      'customFont',
      customFont.value
    )
  )

  fontFile.addEventListener(
    'change',
    () => loadLocalFont(
      fontFile.files?.[0]
    )
  )

  clearFontFile.addEventListener(
    'click',
    () => unloadLocalFont(true)
  )

  const scopeBindings = [
    [scopeMessages, 'scopeMessages'],
    [scopeBubble, 'scopeBubble'],
    [scopeComposer, 'scopeComposer'],
    [scopeMenus, 'scopeMenus'],
    [scopeNavigation, 'scopeNavigation'],
    [scopeAll, 'scopeAll'],
  ]

  for (const [input, key] of scopeBindings) {
    input.addEventListener(
      'change',
      () => updateSetting(
        key,
        input.checked
      )
    )
  }

  justify.addEventListener(
    'change',
    () => updateSetting(
      'justifyMessages',
      justify.checked
    )
  )

  hyphens.addEventListener(
    'change',
    () => updateSetting(
      'hyphenateMessages',
      hyphens.checked
    )
  )

  readingWidth.addEventListener(
    'change',
    () => updateSetting(
      'readingWidth',
      readingWidth.value
    )
  )

  paragraphSpacing.addEventListener(
    'input',
    () => updateSetting(
      'paragraphSpacing',
      Number(paragraphSpacing.value)
    )
  )

  letterSpacing.addEventListener(
    'input',
    () => updateSetting(
      'letterSpacing',
      Number(letterSpacing.value)
    )
  )

  wordSpacing.addEventListener(
    'input',
    () => updateSetting(
      'wordSpacing',
      Number(wordSpacing.value)
    )
  )

  size.addEventListener(
    'input',
    () => updateSetting(
      'textSize',
      Number(size.value)
    )
  )

  line.addEventListener(
    'input',
    () => updateSetting(
      'lineHeight',
      Number(line.value)
    )
  )

  function syncFFThinkBackendConfig() {
    ctx.sendToBackend({
      type: 'ff_think_fix_config',
      enabled: Boolean(settings.ffThinkFixEnabled),
      config: {
        boundaryText: settings.ffThinkBoundaryText,
        reasoningSide: settings.ffThinkReasoningSide,
        includeMarker: settings.ffThinkIncludeMarker,
      },
    })
  }

  let ffManualRequestId = null
  let ffManualTimeout = null

  function finishFFManualRequest() {
    if (ffManualTimeout) {
      clearTimeout(ffManualTimeout)
      ffManualTimeout = null
    }

    ffManualRequestId = null

    if (ffThinkRunNow) {
      ffThinkRunNow.disabled = false
    }
  }

  ffThinkFix.addEventListener(
    'change',
    () => {
      updateSetting(
        'ffThinkFixEnabled',
        ffThinkFix.checked,
        false,
        false
      )

      syncFFThinkBackendConfig()

      if (ffThinkStatus) {
        ffThinkStatus.textContent =
          ffThinkFix.checked
            ? 'Enabled — backend auto-fix is armed for the next completed AI reply.'
            : 'Automatic fix disabled. Manual ▶ still works.'
      }
    }
  )

  ffThinkReasoningSide.addEventListener(
    'change',
    () => {
      settings = {
        ...settings,
        ffThinkReasoningSide:
          ffThinkReasoningSide.value === 'after'
            ? 'after'
            : 'before',
      }

      saveSettings()
      syncControls()
      syncFFThinkBackendConfig()

      if (ffThinkStatus) {
        ffThinkStatus.textContent =
          settings.ffThinkReasoningSide === 'after'
            ? 'FF split set to move text after the marker into reasoning.'
            : 'FF split set to move text before the marker into reasoning.'
      }
    }
  )

  ffThinkIncludeMarker.addEventListener(
    'change',
    () => {
      settings = {
        ...settings,
        ffThinkIncludeMarker:
          ffThinkIncludeMarker.checked,
      }

      saveSettings()
      syncControls()
      syncFFThinkBackendConfig()

      if (ffThinkStatus) {
        ffThinkStatus.textContent =
          settings.ffThinkIncludeMarker
            ? 'FF marker will move into reasoning with the selected side.'
            : 'FF marker will remain visible in normal message content.'
      }
    }
  )

  const ffTextBindings = [
    [ffThinkBoundaryText, 'ffThinkBoundaryText'],
  ]

  for (const [input, key] of ffTextBindings) {
    input.addEventListener('input', () => {
      settings = {
        ...settings,
        [key]: input.value,
      }
      saveSettings()
      syncFFThinkBackendConfig()
    })
  }

  ffThinkResetPattern.addEventListener(
    'click',
    () => {
      settings = {
        ...settings,
        ffThinkBoundaryText: DEFAULTS.ffThinkBoundaryText,
      }

      saveSettings()
      syncControls()
      syncFFThinkBackendConfig()

      if (ffThinkStatus) {
        ffThinkStatus.textContent =
          'FF think fix boundary reset to default.'
      }
    }
  )

  ffThinkRunNow.addEventListener(
    'click',
    () => {
      let chatId = null
      let latestMessageId = null

      try {
        const active =
          ctx.getActiveChat()

        chatId =
          typeof active?.chatId === 'string'
            ? active.chatId
            : null

        latestMessageId =
          ctx.messages?.getLatestMessageId?.() || null
      } catch {
        chatId = null
        latestMessageId = null
      }

      if (!chatId) {
        if (ffThinkStatus) {
          ffThinkStatus.textContent =
            'Manual FF fix could not detect the current chat.'
        }
        return
      }

      const requestId =
        `manual:${Date.now()}:${
          Math.random()
            .toString(36)
            .slice(2, 9)
        }`

      ffManualRequestId = requestId
      ffThinkRunNow.disabled = true

      if (ffThinkStatus) {
        ffThinkStatus.textContent =
          latestMessageId
            ? `▶ Current chat found. Latest logical message: ${latestMessageId.slice(0, 8)}… Asking backend for the latest assistant.`
            : '▶ Current chat found. Asking backend for the latest assistant.'
      }

      try {
        ctx.sendToBackend({
          type: 'ff_think_fix_manual',
          requestId,
          chatId,
          latestMessageId,
          config: {
            boundaryText: settings.ffThinkBoundaryText,
        reasoningSide: settings.ffThinkReasoningSide,
        includeMarker: settings.ffThinkIncludeMarker,
            reasoningSide: settings.ffThinkReasoningSide,
            includeMarker: settings.ffThinkIncludeMarker,
          },
        })
      } catch (error) {
        finishFFManualRequest()

        if (ffThinkStatus) {
          ffThinkStatus.textContent =
            `Manual FF fix could not contact the backend: ${
              error?.message || 'unknown error'
            }`
        }
        return
      }

      ffManualTimeout =
        setTimeout(() => {
          if (
            ffManualRequestId !== requestId
          ) {
            return
          }

          finishFFManualRequest()

          if (ffThinkStatus) {
            ffThinkStatus.textContent =
              'Manual FF fix timed out: the backend did not answer within 9 seconds. If the FF backend bundle line still says checking, the backend worker did not load.'
          }
        }, 9000)
    }
  )

  const autoRegenAttempts =
    new Map()

  let pendingAutoRegenTimer = null

  function autoRegenKey(payload) {
    return [
      payload?.chatId || 'chat',
      payload?.messageId || 'message',
    ].join(':')
  }

  function triggerMatchesAutoRegen(
    content
  ) {
    const trigger =
      settings.autoRegenerateTriggerText
        .trim()

    if (!trigger) return false

    return String(content || '')
      .toLocaleLowerCase()
      .includes(
        trigger.toLocaleLowerCase()
      )
  }

  function pruneAutoRegenAttempts() {
    while (
      autoRegenAttempts.size > 50
    ) {
      const firstKey =
        autoRegenAttempts.keys()
          .next().value

      if (!firstKey) break
      autoRegenAttempts.delete(firstKey)
    }
  }

  function scheduleAutoRegenerate(
    payload
  ) {
    if (
      !settings.autoRegenerateEnabled ||
      payload?.error
    ) {
      return
    }

    const key =
      autoRegenKey(payload)

    if (
      !triggerMatchesAutoRegen(
        payload?.content
      )
    ) {
      autoRegenAttempts.delete(key)
      return
    }

    const current =
      Number(
        autoRegenAttempts.get(key) || 0
      )

    const maxAttempts =
      clamp(
        settings.autoRegenerateMaxAttempts,
        1,
        10,
        DEFAULTS.autoRegenerateMaxAttempts
      )

    if (current >= maxAttempts) {
      if (autoRegenStatus) {
        autoRegenStatus.textContent =
          `Auto regenerate stopped after ${maxAttempts} retries for this reply.`
      }
      return
    }

    autoRegenAttempts.set(
      key,
      current + 1
    )
    pruneAutoRegenAttempts()

    if (pendingAutoRegenTimer) {
      clearTimeout(
        pendingAutoRegenTimer
      )
    }

    if (autoRegenStatus) {
      autoRegenStatus.textContent =
        `Trigger matched — regeneration ${current + 1}/${maxAttempts} queued.`
    }

    pendingAutoRegenTimer =
      setTimeout(() => {
        pendingAutoRegenTimer = null

        if (
          !settings.autoRegenerateEnabled
        ) {
          return
        }

        const clicked =
          clickNativeRegenerate()

        if (autoRegenStatus) {
          autoRegenStatus.textContent =
            clicked
              ? `Trigger matched — regeneration ${current + 1}/${maxAttempts} started.`
              : 'Trigger matched, but the native Regenerate button was not found.'
        }
      }, 900)
  }

  settingsPersistence.addEventListener(
    'change',
    () => {
      settings = {
        ...settings,
        settingsPersistenceMode:
          settingsPersistence.value === 'browser'
            ? 'browser'
            : 'account',
      }
      saveSettings()
      syncControls()

      if (settings.settingsPersistenceMode === 'account') {
        bedtimeSettingsReady = false
        requestAccountSettings()
      } else if (settingsSaveStatus) {
        bedtimeSettingsReady = true
        settingsSaveStatus.textContent =
          'Settings storage: this browser only.'
      }
    }
  )

  autoRegenEnabled.addEventListener(
    'change',
    () => {
      const trigger =
        autoRegenTrigger.value
          .trim()

      updateSetting(
        'autoRegenerateEnabled',
        Boolean(
          autoRegenEnabled.checked &&
          trigger
        ),
        false,
        false
      )

      syncAutoRegenerateStatus()
      applyToolbarVisibility()
    }
  )

  autoRegenTrigger.addEventListener(
    'input',
    () => {
      const value =
        autoRegenTrigger.value

      settings = {
        ...settings,
        autoRegenerateTriggerText:
          value,
        ...(
          value.trim()
            ? {}
            : {
                autoRegenerateEnabled:
                  false,
              }
        ),
      }

      saveSettings()
      syncControls()
      syncAutoRegenerateStatus()
      applyToolbarVisibility()
    }
  )

  autoRegenMax.addEventListener(
    'input',
    () => updateSetting(
      'autoRegenerateMaxAttempts',
      Number(autoRegenMax.value),
      false,
      false
    )
  )

  toolbarSpacing.addEventListener(
    'input',
    () => updateSetting(
      'toolbarSpacing',
      Number(toolbarSpacing.value)
    )
  )

  reset.addEventListener(
    'click',
    () => {
      unloadLocalFont(false)

      settings = {
        ...DEFAULTS,
        savedPresets: settings.savedPresets,
        toolbarHidden: { ...DEFAULT_TOOLBAR_HIDDEN },
        jumpPlacement: { ...settings.jumpPlacement },
        jumpFloatGrouped: settings.jumpFloatGrouped,
        jumpFloatOffset: { ...settings.jumpFloatOffset },
        nativeArrowOffset: { ...settings.nativeArrowOffset },
        floatSize: settings.floatSize,
        floatOpacity: settings.floatOpacity,
        floatShape: settings.floatShape,
        floatShowWhen: settings.floatShowWhen,
        floatStyleNative: settings.floatStyleNative,
        hideNativeWhenOursFloats: settings.hideNativeWhenOursFloats,
      }

      presetName.value = ''
      presetStatus.textContent = 'Reading controls restored. Your saved setups are still available.'
      saveSettings()
      applyCssSettings()
      syncControls()
      rebuildAll()
      renderPreview()
    }
  )

  // Automatic FF fixing is handled by the backend GENERATION_ENDED listener.
  // Sync the saved user choice/config as soon as the frontend loads.
  syncFFThinkBackendConfig()

  // The reminder follows the viewer's local clock, independent of persona or messages.
  let bedtimeSettingsReady = settings.settingsPersistenceMode !== 'account'
  let bedtimeModal = null
  let bedtimeCompanion = null
  function dismissBedtimeTonight() {
    const night = bedtimeNight(new Date(), settings.bedtimeReminderTime, settings.bedtimeReminderUntil)
    if (!night) return
    settings.bedtimeDismissedNight = night
    settings.bedtimeSnoozedUntil = 0
    saveSettings()
  }
  function snoozeBedtime(minutes) {
    settings.bedtimeSnoozeMinutes = minutes
    settings.bedtimeSnoozedUntil = Date.now() + minutes * 60_000
    saveSettings()
    syncControls()
    scheduleBedtimeCheck()
  }
  function showBedtimeReminder() {
    if (bedtimeModal || bedtimeCompanion?.isVisible()) return
    try {
      bedtimeCompanion ||= createBedtimeCompanion(document, {
        onDismiss: dismissBedtimeTonight,
        onSnooze: snoozeBedtime,
        snoozeMinutes: () => settings.bedtimeSnoozeMinutes,
      })
      bedtimeCompanion.show()
      return
    } catch (error) {
      console.warn('[Lumi Toolkit] Bedtime bunny could not appear:', error)
    }
    try {
      const modal = ctx.ui.showModal({ title: 'Bedtime reminder', width: 280, maxHeight: 220, persistent: false })
      const message = document.createElement('div')
      message.textContent = "I'm sleepy. You should go to bed too."
      message.style.cssText = 'padding:10px 8px;font-size:1rem;font-weight:700;line-height:1.3;text-align:center'
      const actions = document.createElement('div')
      actions.style.cssText = 'display:flex;gap:6px;padding:6px'
      const snooze = document.createElement('button')
      snooze.type = 'button'
      snooze.textContent = 'Snooze'
      snooze.setAttribute('aria-label', `Snooze for ${settings.bedtimeSnoozeMinutes} minutes`)
      const dismiss = document.createElement('button')
      dismiss.type = 'button'
      dismiss.textContent = 'Leave'
      dismiss.setAttribute('aria-label', 'Leave for tonight')
      actions.append(snooze, dismiss)
      modal.root.append(message, actions)
      bedtimeModal = modal
      let snoozing = false
      modal.onDismiss(() => {
        if (bedtimeModal !== modal) return
        bedtimeModal = null
        if (!snoozing && settings.bedtimeReminderEnabled) dismissBedtimeTonight()
      })
      snooze.addEventListener('click', () => {
        snoozing = true
        snoozeBedtime(settings.bedtimeSnoozeMinutes)
        modal.dismiss()
      })
      dismiss.addEventListener('click', () => modal.dismiss())
    } catch (error) {
      console.warn('[Lumi Toolkit] Bedtime reminder failed:', error)
    }
  }
  const bedtimeGate = createBedtimeGate({
    now: () => new Date(),
    config: () => ({
      enabled: bedtimeSettingsReady && settings.bedtimeReminderEnabled,
      bedtime: settings.bedtimeReminderTime,
      wakeTime: settings.bedtimeReminderUntil,
    }),
    hasOpenChat: () => document.visibilityState !== 'hidden'
      && Boolean(ctx.getActiveChat?.()?.chatId)
      && Boolean(document.querySelector('[data-component="InputArea"]')),
    dismissedNight: () => settings.bedtimeDismissedNight,
    snoozedUntil: () => settings.bedtimeSnoozedUntil,
    isVisible: () => Boolean(bedtimeModal || bedtimeCompanion?.isVisible()),
    show: showBedtimeReminder,
  })
  let bedtimeCheckTimer = null
  function checkBedtimeReminder() {
    bedtimeGate.check()
  }
  function scheduleBedtimeCheck() {
    if (bedtimeCheckTimer) clearTimeout(bedtimeCheckTimer)
    checkBedtimeReminder()
    const now = Date.now()
    const minuteDelay = 60_050 - now % 60_000
    const snoozeDelay = settings.bedtimeSnoozedUntil > now
      ? settings.bedtimeSnoozedUntil - now + 50 : Infinity
    bedtimeCheckTimer = setTimeout(scheduleBedtimeCheck, Math.min(minuteDelay, snoozeDelay))
  }
  bedtimeEnabled.addEventListener('change', () => {
    settings.bedtimeReminderEnabled = bedtimeEnabled.checked
    if (!settings.bedtimeReminderEnabled) {
      bedtimeCompanion?.hide()
      bedtimeModal?.dismiss()
    }
    saveSettings()
    syncControls()
    checkBedtimeReminder()
  })
  for (const [control, key] of [
    [bedtimeTime, 'bedtimeReminderTime'],
    [bedtimeUntil, 'bedtimeReminderUntil'],
  ]) {
    control.addEventListener('change', () => {
      if (!validClockTime(control.value)) { syncControls(); return }
      settings[key] = control.value
      saveSettings()
      syncControls()
      checkBedtimeReminder()
    })
  }
  bedtimeSnooze.addEventListener('change', () => {
    settings.bedtimeSnoozeMinutes = Math.min(120, Math.max(1, Math.round(Number(bedtimeSnooze.value) || 15)))
    saveSettings()
    syncControls()
  })
  document.addEventListener('visibilitychange', checkBedtimeReminder)
  window.addEventListener('focus', checkBedtimeReminder)
  scheduleBedtimeCheck()
  let loreCleanupGroups = []
  let loreCleanupUnlinked = []
  let loreCleanupCharacters = []
  let loreCleanupBusy = false

  function escapeLoreHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;')
  }

  function setLoreCleanupBusy(busy, message) {
    loreCleanupBusy = Boolean(busy)
    if (loreScan) loreScan.disabled = loreCleanupBusy
    if (loreCleanExact) loreCleanExact.disabled = loreCleanupBusy
    if (loreStatus && typeof message === 'string') {
      loreStatus.textContent = message
    }
  }

  async function loreApi(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'same-origin',
      cache: 'no-store',
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    })

    if (!response.ok) {
      let detail = ''
      try {
        const body = await response.json()
        detail = body?.error ? `: ${body.error}` : ''
      } catch {}
      throw new Error(`${response.status} ${response.statusText}${detail}`)
    }

    if (response.status === 204) return null
    return response.json()
  }

  async function lorePaged(path) {
    const all = []
    let offset = 0

    while (true) {
      const separator = path.includes('?') ? '&' : '?'
      const page = await loreApi(
        `${path}${separator}limit=200&offset=${offset}`
      )
      const data = Array.isArray(page?.data) ? page.data : []
      all.push(...data)
      const total = Number(page?.total ?? all.length)

      if (!data.length || all.length >= total) return all
      offset += data.length
    }
  }

  async function loreBookEntries(bookId) {
    return lorePaged(
      `/api/v1/world-books/${encodeURIComponent(bookId)}/entries`
    )
  }

  function characterLoreIds(character) {
    if (Array.isArray(character?.world_book_ids)) {
      return character.world_book_ids.filter(id => typeof id === 'string')
    }

    const ext = character?.extensions || {}

    if (Array.isArray(ext.world_book_ids)) {
      return ext.world_book_ids.filter(id => typeof id === 'string')
    }

    if (typeof ext.world_book_id === 'string' && ext.world_book_id) {
      return [ext.world_book_id]
    }

    return []
  }

  function stableLoreValue(value, key = '') {
    if (Array.isArray(value)) {
      const mapped = value.map(item => stableLoreValue(item))
      if (key === 'key' || key === 'keysecondary') {
        return mapped.map(String).sort()
      }
      return mapped
    }

    if (value && typeof value === 'object') {
      const result = {}

      for (const childKey of Object.keys(value).sort()) {
        if (
          [
            'id',
            'uid',
            'world_book_id',
            'created_at',
            'updated_at',
            'revision',
          ].includes(childKey)
        ) {
          continue
        }

        result[childKey] =
          stableLoreValue(
            value[childKey],
            childKey
          )
      }

      return result
    }

    return value
  }

  function loreEntrySignature(entry) {
    return JSON.stringify(
      stableLoreValue(entry)
    )
  }

  function normalizedLoreName(name) {
    return String(name || '')
      .normalize('NFKC')
      .trim()
      .toLocaleLowerCase()
      .replace(/[\s_-]+/g, ' ')
  }

  function bookExactSignature(book, entries) {
    return JSON.stringify({
      name: normalizedLoreName(book?.name),
      entries:
        entries
          .map(loreEntrySignature)
          .sort(),
    })
  }

  function cardRefsByBook(characters) {
    const refs = new Map()

    for (const character of characters) {
      for (const bookId of characterLoreIds(character)) {
        const current = refs.get(bookId) || []
        current.push({
          id: character.id,
          name: character.name || 'Unnamed character',
        })
        refs.set(bookId, current)
      }
    }

    return refs
  }

  function shortLoreId(id) {
    const text = String(id || '')

    if (text.length <= 18) return text

    return `${text.slice(0, 8)}…${text.slice(-6)}`
  }

  function removeLorebookFromSnapshot(bookId) {
    loreCleanupUnlinked =
      loreCleanupUnlinked.filter(
        book => book.id !== bookId
      )

    loreCleanupGroups =
      loreCleanupGroups.flatMap(group => {
        const nextBooks =
          group.books.filter(
            book => book.id !== bookId
          )

        if (nextBooks.length < 2) {
          return []
        }

        const keepStillExists =
          nextBooks.some(
            book =>
              book.id ===
              group.recommendedKeepId
          )

        let recommendedKeepId =
          group.recommendedKeepId

        if (!keepStillExists) {
          recommendedKeepId =
            [...nextBooks]
              .sort((a, b) => {
                if (
                  a.cardRefs.length !==
                  b.cardRefs.length
                ) {
                  return (
                    b.cardRefs.length -
                    a.cardRefs.length
                  )
                }

                return a.id.localeCompare(b.id)
              })[0].id
        }

        return [{
          ...group,
          books: nextBooks,
          recommendedKeepId,
        }]
      })
  }

  function refreshLoreSnapshotRefs() {
    const refs =
      cardRefsByBook(
        loreCleanupCharacters
      )

    loreCleanupGroups =
      loreCleanupGroups.map(group => ({
        ...group,
        books:
          group.books.map(book => ({
            ...book,
            cardRefs:
              refs.get(book.id) || [],
          })),
      }))

    loreCleanupUnlinked =
      loreCleanupUnlinked
        .map(book => ({
          ...book,
          cardRefs:
            refs.get(book.id) || [],
        }))
        .filter(
          book =>
            book.cardRefs.length === 0
        )
  }

  function renderLoreCleanup() {
    if (loreUnlinked) {
      loreUnlinked.innerHTML =
        loreCleanupUnlinked.length
          ? loreCleanupUnlinked.map(book => `
              <div class="lumibionic-lorebook-card">
                <div class="lumibionic-lorebook-card-title">
                  ${escapeLoreHtml(book.name)}
                </div>

                <div class="lumibionic-lorebook-book">
                  <div class="lumibionic-lorebook-book-head">
                    <span class="lumibionic-lorebook-role">UNLINKED</span>

                    <code
                      class="lumibionic-lorebook-id"
                      title="${escapeLoreHtml(book.id)}"
                    >${escapeLoreHtml(shortLoreId(book.id))}</code>
                  </div>

                  <div class="lumibionic-lorebook-meta">
                    ${book.entryCount} entries · no character-card links
                  </div>
                </div>

                <div class="lumibionic-lorebook-actions">
                  <button
                    type="button"
                    data-lore-delete-unlinked="${escapeLoreHtml(book.id)}"
                  >
                    Delete unlinked lorebook
                  </button>
                </div>
              </div>
            `).join('')
          : '<div class="lumibionic-muted">No unlinked lorebooks found.</div>'
    }

    if (!loreResults) return

    loreResults.innerHTML =
      loreCleanupGroups.length
        ? loreCleanupGroups.map(group => {
            const duplicateBooks =
              group.books.filter(
                book =>
                  book.id !==
                  group.recommendedKeepId
              )

            const affectedCards =
              new Map()

            for (const book of duplicateBooks) {
              for (const ref of book.cardRefs) {
                affectedCards.set(
                  ref.id,
                  ref
                )
              }
            }

            const books =
              group.books
                .map(book => {
                  const keep =
                    book.id ===
                    group.recommendedKeepId

                  const refNames =
                    book.cardRefs
                      .map(ref => ref.name)

                  let refSummary =
                    'no card links'

                  if (refNames.length) {
                    const shown =
                      refNames
                        .slice(0, 2)
                        .join(', ')

                    const more =
                      refNames.length > 2
                        ? ` +${refNames.length - 2} more`
                        : ''

                    refSummary =
                      `${refNames.length} card${refNames.length === 1 ? '' : 's'} · ${shown}${more}`
                  }

                  return `
                    <div class="lumibionic-lorebook-book ${keep ? 'is-keep' : 'is-duplicate'}">
                      <div class="lumibionic-lorebook-book-head">
                        <span class="lumibionic-lorebook-role">
                          ${keep ? 'KEEP' : 'DUPLICATE'}
                        </span>

                        <code
                          class="lumibionic-lorebook-id"
                          title="${escapeLoreHtml(book.id)}"
                        >${escapeLoreHtml(shortLoreId(book.id))}</code>
                      </div>

                      <div class="lumibionic-lorebook-name">
                        ${escapeLoreHtml(book.name)}
                      </div>

                      <div class="lumibionic-lorebook-meta">
                        ${book.entryCount} entries · ${escapeLoreHtml(refSummary)}
                      </div>
                    </div>
                  `
                })
                .join('')

            const affectedCount =
              affectedCards.size

            const duplicateCount =
              duplicateBooks.length

            return `
              <div class="lumibionic-lorebook-card">
                <div class="lumibionic-lorebook-card-title">
                  Exact duplicate · ${escapeLoreHtml(group.name)}
                </div>

                ${books}

                <div class="lumibionic-lorebook-summary">
                  ${affectedCount} card${affectedCount === 1 ? '' : 's'} will be relinked ·
                  ${duplicateCount} duplicate${duplicateCount === 1 ? '' : 's'} will be deleted
                </div>

                <div class="lumibionic-lorebook-actions">
                  <button
                    type="button"
                    data-lore-clean-group="${escapeLoreHtml(group.groupId)}"
                  >
                    Relink &amp; delete ${duplicateCount} duplicate${duplicateCount === 1 ? '' : 's'}
                  </button>
                </div>
              </div>
            `
          }).join('')
        : '<div class="lumibionic-muted">No exact duplicate lorebooks found.</div>'
  }

  async function scanLorebooksDirect() {
    const [books, characters] =
      await Promise.all([
        lorePaged('/api/v1/world-books'),
        lorePaged('/api/v1/characters'),
      ])

    loreCleanupCharacters = characters

    const refs =
      cardRefsByBook(characters)

    const enriched = []
    let completed = 0

    for (const book of books) {
      const entries =
        await loreBookEntries(book.id)

      completed += 1

      if (loreStatus) {
        loreStatus.textContent =
          `Reading lorebook entries… ${completed}/${books.length}`
      }

      enriched.push({
        id: book.id,
        name: book.name || 'Unnamed lorebook',
        entryCount: entries.length,
        cardRefs: refs.get(book.id) || [],
        signature:
          bookExactSignature(
            book,
            entries
          ),
      })
    }

    loreCleanupUnlinked =
      enriched
        .filter(
          book =>
            book.cardRefs.length === 0
        )
        .sort(
          (a, b) =>
            a.name.localeCompare(b.name)
        )

    const bySignature =
      new Map()

    for (const book of enriched) {
      /*
        Empty placeholder books are deliberately not auto-grouped.
        Two empty books can be unrelated even though their entry sets match.
      */
      if (book.entryCount === 0) continue

      const list =
        bySignature.get(
          book.signature
        ) || []

      list.push(book)

      bySignature.set(
        book.signature,
        list
      )
    }

    loreCleanupGroups = []

    let groupNumber = 0

    for (const booksInGroup of bySignature.values()) {
      if (booksInGroup.length < 2) continue

      groupNumber += 1

      const sorted =
        [...booksInGroup]
          .sort((a, b) => {
            if (
              a.cardRefs.length !==
              b.cardRefs.length
            ) {
              return (
                b.cardRefs.length -
                a.cardRefs.length
              )
            }

            return a.id.localeCompare(b.id)
          })

      loreCleanupGroups.push({
        groupId:
          `exact-${groupNumber}`,
        name: sorted[0].name,
        recommendedKeepId:
          sorted[0].id,
        books: sorted,
      })
    }

    loreCleanupGroups.sort(
      (a, b) =>
        a.name.localeCompare(b.name)
    )

    renderLoreCleanup()

    if (loreScan) {
      loreScan.textContent =
        'Rescan lorebooks'
    }

    setLoreCleanupBusy(
      false,
      `Scan complete: ${books.length} lorebooks · ${loreCleanupUnlinked.length} not linked to any card · ${loreCleanupGroups.length} exact duplicate group${loreCleanupGroups.length === 1 ? '' : 's'}.`
    )
  }

  async function updateCharacterLoreIds(
    character,
    nextIds
  ) {
    await loreApi(
      `/api/v1/characters/${encodeURIComponent(character.id)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          world_book_ids: nextIds,
        }),
      }
    )
  }

  async function cleanExactLoreGroup(group) {
    const keepId =
      group.recommendedKeepId

    const duplicateIds =
      group.books
        .map(book => book.id)
        .filter(id => id !== keepId)

    const duplicateSet =
      new Set(duplicateIds)

    let relinkedCardCount = 0
    let deletedCount = 0

    /*
      Rewire every affected card before deleting any book.

      If a card update fails, the error aborts the operation before
      lorebook deletion begins.
    */
    for (const character of loreCleanupCharacters) {
      const current =
        characterLoreIds(character)

      if (
        !current.some(
          id =>
            duplicateSet.has(id)
        )
      ) {
        continue
      }

      const next =
        Array.from(
          new Set(
            current.map(
              id =>
                duplicateSet.has(id)
                  ? keepId
                  : id
            )
          )
        )

      await updateCharacterLoreIds(
        character,
        next
      )

      /*
        Keep our scanned working snapshot current so later cleanup
        actions do not need another full library scan.
      */
      character.world_book_ids =
        [...next]

      relinkedCardCount += 1
    }

    refreshLoreSnapshotRefs()

    /*
      Only delete duplicate books after every required card relink
      has succeeded.
    */
    for (const id of duplicateIds) {
      await loreApi(
        `/api/v1/world-books/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
        }
      )

      removeLorebookFromSnapshot(id)
      deletedCount += 1
    }

    return {
      keepId,
      relinkedCardCount,
      deletedCount,
    }
  }

  async function requestLorebookScan() {
    if (loreCleanupBusy) return

    setLoreCleanupBusy(
      true,
      'Scanning lorebooks and character-card links…'
    )

    try {
      await scanLorebooksDirect()
    } catch (error) {
      setLoreCleanupBusy(
        false,
        `Lorebook cleanup failed: ${
          error?.message ||
          String(error)
        }`
      )
    }
  }

  loreScan?.addEventListener(
    'click',
    requestLorebookScan
  )

  loreCleanExact?.addEventListener(
    'click',
    async () => {
      if (loreCleanupBusy) return

      if (!loreCleanupGroups.length) {
        if (loreStatus) {
          loreStatus.textContent =
            'No exact duplicate groups are currently listed.'
        }
        return
      }

      if (
        !window.confirm(
          `Relink and clean ${loreCleanupGroups.length} exact duplicate group${loreCleanupGroups.length === 1 ? '' : 's'}?\n\nCards are relinked before redundant lorebooks are deleted.`
        )
      ) {
        return
      }

      setLoreCleanupBusy(
        true,
        'Relinking cards and removing exact duplicates…'
      )

      try {
        const groupsToClean =
          [...loreCleanupGroups]

        let relinkedCardCount = 0
        let deletedCount = 0

        for (const group of groupsToClean) {
          const result =
            await cleanExactLoreGroup(group)

          relinkedCardCount +=
            result.relinkedCardCount

          deletedCount +=
            result.deletedCount
        }

        renderLoreCleanup()

        setLoreCleanupBusy(
          false,
          `Cleanup complete: ${relinkedCardCount} card${relinkedCardCount === 1 ? '' : 's'} relinked · ${deletedCount} duplicate lorebook${deletedCount === 1 ? '' : 's'} deleted. Results updated locally; rescan only when you want to refresh the library.`
        )
      } catch (error) {
        setLoreCleanupBusy(
          false,
          `Lorebook cleanup failed: ${
            error?.message ||
            String(error)
          }`
        )
      }
    }
  )

  loreResults?.addEventListener(
    'click',
    async event => {
      const button =
        event.target?.closest?.(
          '[data-lore-clean-group]'
        )

      if (!button || loreCleanupBusy) return

      const groupId =
        button.getAttribute(
          'data-lore-clean-group'
        )

      const group =
        loreCleanupGroups.find(
          item =>
            item.groupId === groupId
        )

      if (!group) return

      if (
        !window.confirm(
          `Keep the ★ copy of "${group.name}", relink every card using the redundant copies, then delete those copies?`
        )
      ) {
        return
      }

      setLoreCleanupBusy(
        true,
        `Cleaning ${group.name}…`
      )

      try {
        const result =
          await cleanExactLoreGroup(group)

        renderLoreCleanup()

        setLoreCleanupBusy(
          false,
          `Cleaned ${group.name}: ${result.relinkedCardCount} card${result.relinkedCardCount === 1 ? '' : 's'} relinked · ${result.deletedCount} duplicate lorebook${result.deletedCount === 1 ? '' : 's'} deleted. Results updated locally.`
        )
      } catch (error) {
        setLoreCleanupBusy(
          false,
          `Lorebook cleanup failed: ${
            error?.message ||
            String(error)
          }`
        )
      }
    }
  )

  loreUnlinked?.addEventListener(
    'click',
    async event => {
      const button =
        event.target?.closest?.(
          '[data-lore-delete-unlinked]'
        )

      if (!button || loreCleanupBusy) return

      const id =
        button.getAttribute(
          'data-lore-delete-unlinked'
        )

      const book =
        loreCleanupUnlinked.find(
          item =>
            item.id === id
        )

      if (!book) return

      if (
        !window.confirm(
          `Delete unlinked lorebook "${book.name}"?\n\nThe current scan found no character card referencing it. This cannot be undone.`
        )
      ) {
        return
      }

      setLoreCleanupBusy(
        true,
        `Deleting ${book.name}…`
      )

      try {
        await loreApi(
          `/api/v1/world-books/${encodeURIComponent(book.id)}`,
          {
            method: 'DELETE',
          }
        )

        removeLorebookFromSnapshot(
          book.id
        )

        renderLoreCleanup()

        setLoreCleanupBusy(
          false,
          `Deleted ${book.name}. Results updated locally; rescan only when you want to refresh the library.`
        )
      } catch (error) {
        setLoreCleanupBusy(
          false,
          `Lorebook cleanup failed: ${
            error?.message ||
            String(error)
          }`
        )
      }
    }
  )

  const unsubAutoRegenerate =
    ctx.events?.on?.(
      'GENERATION_ENDED',
      payload => {
        scheduleAutoRegenerate(payload)
      }
    )

  const unsubBackendMessage =
    ctx.onBackendMessage(payload => {
      if (
        payload?.type ===
        'bionic_settings_loaded'
      ) {
        const saved = payload?.settings

        if (saved && typeof saved === 'object') {
          applyingAccountSettings = true
          try {
            localStorage.setItem(
              SETTINGS_KEY,
              JSON.stringify({
                ...saved,
                settingsPersistenceMode:
                  saved.settingsPersistenceMode === 'browser'
                    ? 'browser'
                    : 'account',
              })
            )
            settings = loadSettings()
            bedtimeSettingsReady = true
            presetName.value = settings.savedPresets.find(saved => settings.preset === `saved:${saved.id}`)?.name || ''
            applyCssSettings()
            syncControls()
            rebuildAll()
            renderPreview()
            syncFFThinkBackendConfig()

            if (settingsSaveStatus) {
              settingsSaveStatus.textContent =
                'Settings storage: account settings loaded.'
            }
          } finally {
            applyingAccountSettings = false
          }
          checkBedtimeReminder()
        } else {
          bedtimeSettingsReady = true
          if (settings.settingsPersistenceMode === 'account') {
            saveSettings()
          }
          checkBedtimeReminder()
          if (settingsSaveStatus) {
            settingsSaveStatus.textContent =
              'Settings storage: account save initialized.'
          }
        }
        return
      }

      if (
        payload?.type ===
        'bionic_settings_saved'
      ) {
        if (settingsSaveStatus) {
          settingsSaveStatus.textContent =
            payload?.ok === false
              ? 'Settings storage: account save failed; browser copy kept.'
              : 'Settings storage: saved to your Lumiverse account.'
        }
        return
      }

      if (
        payload?.type ===
        'ff_think_fix_health'
      ) {
        if (ffThinkBackendStatus) {
          ffThinkBackendStatus.textContent =
            `FF backend bundle: connected v${
              payload.version || '?'
            }`
        }
        return
      }

      if (
        payload?.type ===
        'ff_think_fix_progress'
      ) {
        if (
          payload.source === 'manual' &&
          ffManualRequestId &&
          payload.requestId === ffManualRequestId
        ) {
          if (ffThinkStatus) {
            ffThinkStatus.textContent =
              payload.stage === 'reading'
                ? `▶ Backend v${payload.version || '?'} received the request — reading saved chat messages…`
                : `▶ Backend v${payload.version || '?'} found the assistant — applying native reasoning update…`
          }
        }
        return
      }

      if (
        payload?.type !==
        'ff_think_fix_result'
      ) {
        return
      }

      if (
        payload.source === 'manual' &&
        ffManualRequestId &&
        payload.requestId === ffManualRequestId
      ) {
        finishFFManualRequest()
      }

      if (!ffThinkStatus) return

      const sourceLabel =
        payload.source === 'manual'
          ? 'Manual'
          : 'Automatic'

      if (payload.status === 'fixed') {
        ffThinkStatus.textContent =
          `${sourceLabel} FF fix succeeded — moved ${
            payload.reasoningSide === 'after'
              ? 'post-marker'
              : 'pre-marker'
          } text${
            payload.includeMarker
              ? ' including the marker'
              : ''
          } into native reasoning.`
      } else if (payload.status === 'no_match') {
        ffThinkStatus.textContent =
          `${sourceLabel} FF fix: no matching RP boundary marker in the target reply.`
      } else if (payload.status === 'already_fixed') {
        ffThinkStatus.textContent =
          `${sourceLabel} FF fix: target reply is already split into native reasoning.`
      } else if (payload.status === 'no_assistant') {
        ffThinkStatus.textContent =
          'Manual FF fix: no assistant message was found in this chat.'
      } else if (payload.status === 'not_assistant') {
        ffThinkStatus.textContent =
          'Automatic FF fix skipped: generated target was not an assistant reply.'
      } else if (payload.status === 'busy') {
        ffThinkStatus.textContent =
          `${sourceLabel} FF fix: that message is already being repaired.`
      } else if (payload.status === 'error') {
        ffThinkStatus.textContent =
          `${sourceLabel} FF fix failed: ${payload.error || 'unknown error'}`
      }
    })

  /*
    Ask the backend to identify itself after the receiver is installed.
    If an old backend is still running, this line stays on "checking…",
    which makes a stale hot-reload obvious.
  */
  try {
    ctx.sendToBackend({
      type: 'ff_think_fix_health',
    })
  } catch {
    if (ffThinkBackendStatus) {
      ffThinkBackendStatus.textContent =
        'FF backend: frontend could not send a health check.'
    }
  }

  /*
    Explicitly release any backend->frontend startup messages instead of
    relying on legacy auto-ready timing.
  */
  try {
    ctx.ready?.()
  } catch {}

  if (settings.settingsPersistenceMode === 'account') {
    requestAccountSettings()
  } else if (settingsSaveStatus) {
    settingsSaveStatus.textContent =
      'Settings storage: this browser only.'
  }

  const observer =
    new MutationObserver(
      () => {
        scheduleProcess()
        scheduleFontCompatSettle()
      }
    )

  observer.observe(
    document.body,
    {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'title',
        'aria-label',
        'data-tooltip',
        'data-title',
        'data-composer-action',
        'data-composer-pinned'
      ],
    }
  )

  const GROUP_STATE_KEY = `${UI_STATE_KEY}:groups`

  let groupState = {}
  try {
    groupState = JSON.parse(
      localStorage.getItem(
        GROUP_STATE_KEY
      ) || '{}'
    )
  } catch {
    groupState = {}
  }

  document
    .querySelectorAll(
      '.lumibionic-group'
    )
    .forEach(details => {
      if (details.classList.contains('lumibionic-category-root')) {
        details.open = true
        return
      }
      const key =
        details.getAttribute(
          'data-lumibionic-group'
        )

      if (
        key &&
        typeof groupState[key] ===
          'boolean'
      ) {
        details.open =
          groupState[key]
      }

      details.addEventListener(
        'toggle',
        () => {
          if (!key) return
          groupState[key] =
            details.open
          try {
            localStorage.setItem(
              GROUP_STATE_KEY,
              JSON.stringify(
                groupState
              )
            )
          } catch {}
        }
      )
    })

  applyCssSettings()
  syncControls()
  renderPreview()
  processAll()

  return () => {
    observer.disconnect()
    unsubBackendMessage?.()
    unsubAutoRegenerate?.()

    if (pendingAutoRegenTimer) {
      clearTimeout(
        pendingAutoRegenTimer
      )
      pendingAutoRegenTimer = null
    }

    if (fontCompatSettleTimer) {
      clearTimeout(
        fontCompatSettleTimer
      )
      fontCompatSettleTimer = null
    }

    if (fontCompatLateTimer) {
      clearTimeout(
        fontCompatLateTimer
      )
      fontCompatLateTimer = null
    }

    if (bedtimeCheckTimer) clearTimeout(bedtimeCheckTimer)
    document.removeEventListener('visibilitychange', checkBedtimeReminder)
    window.removeEventListener('focus', checkBedtimeReminder)
    bedtimeCompanion?.destroy()
    bedtimeCompanion = null
    if (bedtimeModal) {
      try {
        const modal = bedtimeModal
        bedtimeModal = null
        modal.dismiss()
      } catch {}
    }

    unwrap()
    unloadLocalFont(false)
    clearToolbarVisibility()

    document
      .querySelectorAll(
        `[${SCROLL_LATEST_WRAPPER_ATTR}]`
      )
      .forEach(wrapper => wrapper.remove())

    document
      .querySelectorAll(
        `[${SCROLL_LATEST_BUTTON_ATTR}]`
      )
      .forEach(button => button.remove())

    document
      .querySelectorAll(
        `[${SCROLL_BOTTOM_WRAPPER_ATTR}], ` +
        `[${SCROLL_BOTTOM_BUTTON_ATTR}], ` +
        '[data-lumibionic-jump-float]'
      )
      .forEach(element => element.remove())

    document
      .querySelectorAll(
        `[${AUTO_REGENERATE_WRAPPER_ATTR}], ` +
        `[${AUTO_REGENERATE_BUTTON_ATTR}]`
      )
      .forEach(element => element.remove())

    document
      .querySelectorAll('.lumibionic-bubble-scope')
      .forEach(el => {
        el.classList.remove('lumibionic-bubble-scope')
      })

    const root = document.documentElement

    for (const className of [
      'lb-font-messages',
      'lb-font-bubble',
      'lb-font-composer',
      'lb-font-menus',
      'lb-font-navigation',
      'lb-font-all',
      ...TOOLBAR_BUTTONS.map(item => item.className),
    ]) {
      root.classList.remove(className)
    }

    for (const property of [
      '--lumibionic-weight',
      '--lumibionic-font-family',
      '--lumibionic-preview-font',
      '--lumibionic-text-size',
      '--lumibionic-text-scale',
      '--lumibionic-line-height',
      '--lumibionic-reading-width',
      '--lumibionic-paragraph-spacing',
      '--lumibionic-letter-spacing',
      '--lumibionic-word-spacing',
      '--lumibionic-preview-letter-spacing',
      '--lumibionic-preview-word-spacing',
      '--lumibionic-preview-hyphens',
      '--lumibionic-arrow-x',
      '--lumibionic-arrow-y',
      '--lumibionic-float-size',
      '--lumibionic-float-opacity',
      '--lumibionic-float-radius',
    ]) {
      root.style.removeProperty(property)
    }

    root.classList.remove(
      'lb-float-style-native',
      'lb-float-hide-at-bottom',
      'lb-native-arrow-replaced'
    )
    root.removeAttribute('data-lumibionic-at-bottom')

    dragCleanup?.()

    tab.destroy()
    removeStyle()
    removeWebFonts(document)
    lorebookOrganizerCleanup?.()
    ctx.dom.cleanup()
  }
}
