/** Correct answers needed to finish a round. */
export const ROUND_LENGTH = 10

/** Czech number format with exactly two decimals, e.g. "12,35". */
const secondsFormat = new Intl.NumberFormat('cs-CZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * A duration in milliseconds as Czech text in seconds with two decimals:
 * 12345.6 → "12,35 s". A non-breaking space keeps the number and "s"
 * on one line.
 */
export function formatSeconds(ms: number): string {
  return `${secondsFormat.format(ms / 1000)} s`
}
