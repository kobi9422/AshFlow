import { Connection, PublicKey, VersionedTransaction } from '@solana/web3.js'

export async function getRecentBurns(connection: Connection, mint: PublicKey, limit = 50) {
  const sigs = await connection.getSignaturesForAddress(mint, { limit })
  const out: any[] = []
  for (const s of sigs) {
    try {
      const tx = await connection.getParsedTransaction(s.signature, { maxSupportedTransactionVersion: 0 })
      if (!tx?.meta) continue
      const inst = tx.transaction.message.instructions
      const parsedIx = tx.meta?.innerInstructions?.flatMap(ii => ii.instructions) || []
      const all = [...(inst as any[]), ...(parsedIx as any[])]

      const burns = all.filter((ix: any) => ix?.parsed?.type === 'burnChecked' || ix?.parsed?.type === 'burn')
      if (burns.length > 0) {
        const total = burns.reduce((acc: number, b: any) => acc + Number(b.parsed.info.amount || 0), 0)
        out.push({ signature: s.signature, slot: s.slot, amount: total, blockTime: s.blockTime })
      }
    } catch {}
  }
  return out.sort((a,b)=> (b.blockTime||0)-(a.blockTime||0))
}

export function decodeVersionedTx(b64: string) {
  const raw = Buffer.from(b64, 'base64')
  return VersionedTransaction.deserialize(raw)
}
