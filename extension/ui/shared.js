/** Used by both the panel and the report. */
import { groups } from './strings.js'

/** What was and wasn't checked, as sentences. `text` turns a key from strings.js into words. */
export function coverage(report, text) {
  const { hidden, frames, fonts, capped } = report.limits
  return [
    text('coveragePage'),
    hidden > 0 && text('coverageHidden'),
    frames > 0 && text('coverageFrames'),
    !fonts && text('coverageFonts'),
    capped && text('coverageCapped'),
  ].filter(Boolean)
}

/** Turns SVG text into an element. */
export function drawing(svg) {
  return document.importNode(new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement, true)
}

/** The groups of checks that ran and found nothing. */
export function cleanGroups(report) {
  const found = new Set(report.findings.map((finding) => finding.id))
  return groups.filter((group) => group.ids.some((id) => report.checks.includes(id)) && !group.ids.some((id) => found.has(id)) && (report.limits.fonts || !group.ids.includes('font-fallback')))
}

/** Fixes each character in its place, so the line shows exactly what the page shows. */
export const inOrder = (text) => `\u202D${text}\u202C`
