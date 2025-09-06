type Props = { title: string, value: string, hint?: string }
export default function StatCard({ title, value, hint }: Props) {
  return (
    <div className="card">
      <div className="text-sm opacity-70">{title}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {hint && <div className="text-xs opacity-60 mt-1">{hint}</div>}
    </div>
  )
}