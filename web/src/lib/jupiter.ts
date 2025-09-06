const JUP_BASE = import.meta.env.VITE_JUP_BASE || 'https://quote-api.jup.ag/v6'

export async function getQuote(inputMint: string, outputMint: string, amount: string, slippageBps = 50) {
  const url = `${JUP_BASE}/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=${slippageBps}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Quote failed')
  return res.json()
}

export async function getSwapTransaction(route: any, userPublicKey: string) {
  const res = await fetch(`${JUP_BASE}/swap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      route,
      userPublicKey,
      wrapAndUnwrapSol: true,
      computeUnitPriceMicroLamports: 'auto',
    })
  })
  if (!res.ok) throw new Error('Swap build failed')
  return res.json()
}
