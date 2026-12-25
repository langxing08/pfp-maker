// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // chrome
  skipToContent: "Skip to content",
  menu: "Menu",

  // the booth (the pfp editor)
  boothLabel: "Avatar booth: add a photo, pick a platform size and a style, download your avatar",
  dropTitle: "Drop a photo here",
  dropHint: "JPG, PNG or WebP. Nothing leaves your device.",
  choosePhoto: "Choose a photo",
  replacePhoto: "Replace photo",
  photoFileLabel: "Your photo",
  platformLabel: "Platform size",
  styleLabel: "Style preset",
  stylePlain: "Plain",
  styleRing: "Ring",
  styleCartoon: "Cartoon",
  stylePixel: "Pixel art",
  styleNeon: "Neon glow",
  styleWatercolor: "Watercolor",
  stylePride: "Pride",
  styleGaming: "Gaming",
  platformDiscord: "Discord 512",
  platformInstagram: "Instagram 1080",
  platformTikTok: "TikTok 400",
  platformX: "X 640",
  primaryNotReady: "Add a photo",
  primaryReady: "Make my avatar",
  primaryWorking: "Cutting…",
  workingLine: "Cutting your avatar: decode, crop, style, save.",
  statusLoaded: "Photo loaded. Pick a style, then make your pfp.",
  statusWorking: "Cutting your avatar…",
  statusReady: "Avatar ready — download it below.",
  resultTitle: "Your photobooth strip",
  stripCapFull: "Profile page",
  stripCapMid: "Member list",
  stripCapSmall: "Chat icon",
  stripAlt: "Photobooth strip: the avatar shown at profile, member-list and chat-icon sizes",
  downloadFree: "Download 512 px PNG — free preview",
  downloadSize: "Download {size} px PNG",
  freeNote: "Free preview: 512 px max, small watermark.",
  hdLine: "Packs unlock {size} px HD without the watermark — see pricing.",
  privacyLine: "Your photo never leaves this page.",
  restart: "Start over",
  errorUnsupported: "Choose a JPG, PNG or WebP photo",
  errorTooLarge: "This file is over {limit}. Pick a smaller photo.",
  errorDecode: "That photo won't open in your browser. Try a JPG or PNG.",

  // the sample block
  sampleBadge: "Sample",
  sampleTitle: "A sample, start to finish",
  sampleBody: "The portrait is a drawing made for this site (CC0 — use it however you like). The strip is what the tool above makes of it.",
  sampleOriginal: "Sample photo",
  sampleResult: "Tool output",
  trySample: "Try this sample",
  zoomLabel: "Zoom",
  frameHint: "Drag the circle (or focus it and use the arrow keys) to move the photo; zoom to fit your face.",
  canvasHint: "Your avatar preview: drag it or press the arrow keys to move the photo.",
  resultMeta: "{size} × {size} PNG, transparent outside the circle",
  sampleOriginalAlt: "The sample photo: a drawn portrait used as the example input",
  sampleResultAlt: "The tool's real output for that photo: a watermarked 512 px circular avatar",

  // plan names (the account area and the pricing page read these)
  planFreeName: "Free",
  planStarterPackName: "Starter pack",
  planCreatorPackName: "Creator pack",

  // contact form
  formEmailLabel: "Your email",
  formMessageLabel: "Your message",
  formSubmit: "Send message",
  formSending: "Sending…",
  formStored: "Thanks — your message is in. We usually reply within two days.",
  formError: "That didn't send. Check your connection and try again.",
  formInvalidEmail: "Enter an email we can reply to.",
  formInvalidMessage: "Write a few words first, then send.",

  // pricing states
  packsComing: "Pack checkout is not open yet. The free tool stays exactly as it is.",
  checkedLabel: "Checked",
  contactAside: "Replies go to the email you give. Messages are kept for 12 months, then deleted.",
  contactFaqTitle: "Questions people ask before writing",
  prideFaqTitle: "Questions about the pride pfp",
  prideAllStylesLine: "Every other preset — pixel, neon, watercolor and more — lives in the main Pfp Maker.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
