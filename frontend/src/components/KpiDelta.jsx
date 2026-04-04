/**
 * Displays a KPI delta as a formatted badge (e.g. +12.3%, -4.0%, +2.1pp).
 *
 * - Positive values get the "up" class, negative values get the "down" class.
 * - Returns `null` when the value is null/undefined/non-numeric (to avoid rendering misleading output).
 *
 * @param {{ value: number|string|null|undefined, suffix?: '%'|'pp' }} props
 * @param {number|string|null|undefined} props.value Delta value to display.
 * @param {'%'|'pp'} [props.suffix='%'] Suffix to display. Use `'pp'` for percentage points.
 * @returns {import('react').ReactElement|null}
 */
export default function KpiDelta({ value, suffix = '%' }) {
  if (value === null || value === undefined) return null
  const v = Number(value)
  if (!Number.isFinite(v)) return null

  const cls =
    v > 0
      ? 'dashboard-delta dashboard-delta--up'
      : v < 0
        ? 'dashboard-delta dashboard-delta--down'
        : 'dashboard-delta'

  const sign = v > 0 ? '+' : ''
  const text = suffix === 'pp' ? `${sign}${v.toFixed(1)}pp` : `${sign}${v.toFixed(1)}%`

  return <span className={cls}>{text}</span>
}