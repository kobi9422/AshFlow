import { solscanTx } from '../lib/formats'
type Item = { signature: string, amount: number, blockTime?: number }
type Props = { items: Item[] }
const fmt = (t?: number) => t ? new Date(t*1000).toLocaleString() : '—'
export default function BurnTable({ items }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left opacity-70 border-b border-neutral-800">
            <th className="py-2">Tx</th><th className="py-2">Amount</th><th className="py-2">Time</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.signature} className="border-b border-neutral-900">
              <td className="py-2"><a className="underline" href={solscanTx(it.signature)} target="_blank" rel="noreferrer">{it.signature.slice(0,8)}…</a></td>
              <td className="py-2">{it.amount.toLocaleString()}</td>
              <td className="py-2">{fmt(it.blockTime)}</td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr><td className="py-6 opacity-60" colSpan={3}>Nessun burn trovato per questo mint (ultime tx esaminate).</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
