import 'dotenv/config'
import { Connection, Keypair, PublicKey, VersionedTransaction, Transaction, sendAndConfirmTransaction } from '@solana/web3.js'
import { getAccount, getAssociatedTokenAddress, createBurnCheckedInstruction, getMint } from '@solana/spl-token'
import fs from 'fs'



const env = (k:string, d?:string)=> process.env[k] ?? d ?? ''
const RPC_URL = env('RPC_URL')
const MINT = env('MINT')
const INPUT_MINT = env('INPUT_MINT', 'So11111111111111111111111111111111111111112')
const FEE_VAULT = env('FEE_VAULT')
const THRESHOLD_LAMPORTS = parseInt(env('THRESHOLD_LAMPORTS','10000000'))
const INTERVAL_SEC = parseInt(env('INTERVAL_SEC','60'))
const JUP_BASE = env('JUP_BASE','https://quote-api.jup.ag/v6')
const WALLET_KEYPAIR = env('WALLET_KEYPAIR','./keypair.json')
const SLIPPAGE_BPS = parseInt(env('SLIPPAGE_BPS','50'))
const PERCENT_TO_SPEND_BP = parseInt(env('PERCENT_TO_SPEND_BP','10000')) // 100%
const BURN_FROM = env('BURN_FROM','wallet') // wallet | associated

if (!RPC_URL || !MINT) {
  console.error('Missing RPC_URL or MINT')
  process.exit(1)
}

const connection = new Connection(RPC_URL, 'confirmed')
const wallet = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(WALLET_KEYPAIR,'utf-8'))))

// Helper functions
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function retryOperation<T>(operation: () => Promise<T>, maxRetries: number): Promise<T> {
  let lastError: Error
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error: any) {
      lastError = error
      console.warn(`[RETRY] Attempt ${attempt}/${maxRetries} failed:`, error.message)
      
      if (attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000) // Exponential backoff, max 10s
        console.log(`[RETRY] Waiting ${delay}ms before retry...`)
        await sleep(delay)
      }
    }
  }
  
  throw lastError!
}

async function getQuoteLamports(lamports: number) {
  const url = `${JUP_BASE}/quote?inputMint=${INPUT_MINT}&outputMint=${MINT}&amount=${lamports}&slippageBps=${SLIPPAGE_BPS}`
  const res = await fetch(url)
  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(`Quote failed: ${res.status} ${res.statusText} - ${errorText}`)
  }
  return res.json()
}
async function getSwapTx(route: any, userPublicKey: string) {
  const res = await fetch(`${JUP_BASE}/swap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ route, userPublicKey, wrapAndUnwrapSol: true, computeUnitPriceMicroLamports: 'auto' })
  })
  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(`Swap build failed: ${res.status} ${res.statusText} - ${errorText}`)
  }
  return res.json()
}

async function vaultBalance(): Promise<number> {
  if (!FEE_VAULT) return 0
  return await connection.getBalance(new PublicKey(FEE_VAULT))
}

async function runOnce() {
  const timestamp = new Date().toISOString()
  console.log(`[${timestamp}] Starting buyback & burn cycle`)
  
  try {
    let spendLamports = 0
    if (FEE_VAULT) {
      const bal = await vaultBalance()
      console.log(`[${timestamp}] Vault balance: ${bal} lamports`)
      if (bal < THRESHOLD_LAMPORTS) {
        console.log(`[${timestamp}] [SKIP] Vault balance ${bal} < threshold ${THRESHOLD_LAMPORTS}`)
        return
      }
      spendLamports = Math.floor(bal * PERCENT_TO_SPEND_BP / 10000)
    } else {
      const bal = await connection.getBalance(wallet.publicKey)
      console.log(`[${timestamp}] Wallet balance: ${bal} lamports`)
      if (bal < THRESHOLD_LAMPORTS) {
        console.log(`[${timestamp}] [SKIP] Wallet balance ${bal} < threshold ${THRESHOLD_LAMPORTS}`)
        return
      }
      spendLamports = Math.floor(bal * PERCENT_TO_SPEND_BP / 10000)
    }

    console.log(`[${timestamp}] [INFO] Spending ${spendLamports} lamports (${PERCENT_TO_SPEND_BP/100}%)`)

    // Get quote with retry
    console.log(`[${timestamp}] [SWAP] Getting quote from Jupiter...`)
    const quote = await retryOperation(() => getQuoteLamports(spendLamports), 3)
    console.log(`[${timestamp}] [SWAP] Quote received: ${quote.outAmount} tokens expected`)
    
    // Get swap transaction
    console.log(`[${timestamp}] [SWAP] Building swap transaction...`)
    const swap = await retryOperation(() => getSwapTx(quote, wallet.publicKey.toBase58()), 3)
    
    // Execute swap
    const tx = VersionedTransaction.deserialize(Buffer.from(swap.swapTransaction, 'base64'))
    tx.sign([wallet])
    console.log(`[${timestamp}] [SWAP] Sending swap transaction...`)
    const sigSwap = await connection.sendTransaction(tx, { skipPreflight: false })
    console.log(`[${timestamp}] [SWAP] Transaction sent: ${sigSwap}`)
    
    await connection.confirmTransaction(sigSwap, 'confirmed')
    console.log(`[${timestamp}] [SWAP] ✅ Swap confirmed: ${sigSwap}`)

    // Wait a bit for token account to update
    await sleep(2000)
    
    // Get token account and burn
    console.log(`[${timestamp}] [BURN] Checking token balance...`)
    const ata = await getAssociatedTokenAddress(new PublicKey(MINT), wallet.publicKey)
    const acc = await getAccount(connection, ata)
    const amountToBurn = acc.amount
    
    if (amountToBurn === 0n) {
      console.log(`[${timestamp}] [BURN] ⚠️ No tokens to burn in ATA`)
      return
    }

    console.log(`[${timestamp}] [BURN] Burning ${amountToBurn} tokens...`)
    const mintInfo = await getMint(connection, new PublicKey(MINT))
    const decimals = mintInfo.decimals
    const ix = createBurnCheckedInstruction(ata, new PublicKey(MINT), wallet.publicKey, Number(amountToBurn), decimals)
    const burnTx = new Transaction().add(ix)
    burnTx.feePayer = wallet.publicKey
    const { blockhash } = await connection.getLatestBlockhash()
    burnTx.recentBlockhash = blockhash
    
    const sigBurn = await sendAndConfirmTransaction(connection, burnTx, [wallet], { skipPreflight: false })
    console.log(`[${timestamp}] [BURN] ✅ Burn completed: ${sigBurn}`)
    console.log(`[${timestamp}] [SUCCESS] Cycle completed successfully`)
    
  } catch (error: any) {
    console.error(`[${timestamp}] [ERROR] Cycle failed:`, error.message)
    if (error.logs) {
      console.error(`[${timestamp}] [ERROR] Transaction logs:`, error.logs)
    }
    throw error
  }
}

async function main() {
  const startTime = new Date().toISOString()
  console.log(`[${startTime}] 🚀 AshFlow Worker Starting...`)
  console.log(`[${startTime}] Configuration:`)
  console.log(`  - RPC: ${RPC_URL}`)
  console.log(`  - Input Mint: ${INPUT_MINT}`)
  console.log(`  - Output Mint: ${MINT}`)
  console.log(`  - Threshold: ${THRESHOLD_LAMPORTS} lamports`)
  console.log(`  - Spend Percentage: ${PERCENT_TO_SPEND_BP/100}%`)
  console.log(`  - Interval: ${INTERVAL_SEC}s`)
  console.log(`  - Slippage: ${SLIPPAGE_BPS/100}%`)
  console.log(`  - Fee Vault: ${FEE_VAULT || 'Not configured (using wallet balance)'}`)
  console.log(`  - Wallet: ${wallet.publicKey.toBase58()}`)
  console.log(`[${startTime}] ✅ Worker initialized successfully`)
  
  let cycleCount = 0
  
  while (true) {
    cycleCount++
    const cycleStart = new Date().toISOString()
    console.log(`\n[${cycleStart}] 🔄 Starting cycle #${cycleCount}`)
    
    try {
      await runOnce()
      console.log(`[${new Date().toISOString()}] ✅ Cycle #${cycleCount} completed successfully`)
    } catch (error: any) {
      console.error(`[${new Date().toISOString()}] ❌ Cycle #${cycleCount} failed:`, error.message)
      if (error.stack) {
        console.error(`[${new Date().toISOString()}] Stack trace:`, error.stack)
      }
    }
    
    console.log(`[${new Date().toISOString()}] ⏳ Waiting ${INTERVAL_SEC}s until next cycle...`)
    await sleep(INTERVAL_SEC * 1000)
  }
}

// Graceful shutdown handling
process.on('SIGINT', () => {
  console.log(`\n[${new Date().toISOString()}] 🛑 Received SIGINT, shutting down gracefully...`)
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log(`\n[${new Date().toISOString()}] 🛑 Received SIGTERM, shutting down gracefully...`)
  process.exit(0)
})

main().catch(error => {
  console.error(`[${new Date().toISOString()}] 💥 Fatal error:`, error)
  process.exit(1)
})
