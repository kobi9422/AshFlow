export const short = (s: string, n = 4) => s ? `${s.slice(0, n)}…${s.slice(-n)}` : ''

export const solscanTx = (sig: string) => {
  const base = import.meta.env.VITE_SOLSCAN_BASE || 'https://solscan.io'
  return `${base}/tx/${sig}`
}
