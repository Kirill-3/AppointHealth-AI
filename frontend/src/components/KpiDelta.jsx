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