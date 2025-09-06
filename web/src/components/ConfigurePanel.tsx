import { useState } from 'react'
type Props = { mint: string, onMintChange: (m: string)=>void }
export default function ConfigurePanel({ mint, onMintChange }: Props) {
  const [val, setVal] = useState(mint || '')
  return (
    <div className="card space-y-3">
      <h2 className="text-lg font-semibold">Configurazione</h2>
      <label className="block text-sm opacity-80">Token Mint (SPL)</label>
      <input value={val} onChange={e=>setVal(e.target.value)} placeholder="Mint address" className="input" />
      <div className="flex gap-2">
        <button onClick={()=>onMintChange(val)} className="btn">Salva</button>
        <button onClick={()=>setVal('')} className="btn">Reset</button>
      </div>
      <p className="text-xs opacity-60">Imposta il mint del tuo token. La pagina rileva eventi **burn** recenti.</p>
    </div>
  )
}
