import { useState, useMemo } from 'react'
import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { PublicKey, Transaction, VersionedTransaction } from '@solana/web3.js'
import { getAssociatedTokenAddress, getAccount, createBurnCheckedInstruction } from '@solana/spl-token'
import { getQuote, getSwapTransaction } from '../lib/jupiter'
import toast from 'react-hot-toast'
import { short } from '../lib/formats'

const INPUT_DEFAULT = import.meta.env.VITE_INPUT_MINT || 'So11111111111111111111111111111111111111112'

// Input validation helpers
const validateAmount = (value: string): { isValid: boolean; error?: string } => {
  if (!value || value.trim() === '') {
    return { isValid: false, error: 'Amount is required' }
  }
  
  const numValue = parseFloat(value)
  if (isNaN(numValue) || numValue <= 0) {
    return { isValid: false, error: 'Amount must be a positive number' }
  }
  
  if (numValue < 1000000) {
    return { isValid: false, error: 'Minimum amount is 1000000 base units' }
  }
  
  if (numValue > 1000000000000) {
    return { isValid: false, error: 'Maximum amount is 1000000000000 base units' }
  }
  
  return { isValid: true }
}

const validateMintAddress = (address: string): { isValid: boolean; error?: string } => {
  if (!address || address.trim() === '') {
    return { isValid: false, error: 'Token mint address is required' }
  }
  
  try {
    new PublicKey(address)
    return { isValid: true }
  } catch {
    return { isValid: false, error: 'Invalid token mint address format' }
  }
}

type Props = { mint: string }
export default function BuybackBurn({ mint }: Props) {
  const { connection } = useConnection()
  const { publicKey, signTransaction, sendTransaction } = useWallet()
  const [inputMint, setInputMint] = useState(INPUT_DEFAULT)
  const [amount, setAmount] = useState('1000000') // in base units (1e9 for SOL lamports)
  const [status, setStatus] = useState<string>('')
  const [errors, setErrors] = useState<{ amount?: string; mint?: string; inputMint?: string }>({})

  const can = useMemo(()=> !!publicKey && !!signTransaction && !!mint, [publicKey, signTransaction, mint])

  const buybackBurn = async () => {
    if (!publicKey || !signTransaction) return
    
    // Validate inputs before proceeding
    const amountValidation = validateAmount(amount)
    const mintValidation = validateMintAddress(mint)
    const inputMintValidation = validateMintAddress(inputMint)
    
    const newErrors: { amount?: string; mint?: string; inputMint?: string } = {}
    
    if (!amountValidation.isValid) {
      newErrors.amount = amountValidation.error
    }
    if (!mintValidation.isValid) {
      newErrors.mint = mintValidation.error
    }
    if (!inputMintValidation.isValid) {
      newErrors.inputMint = inputMintValidation.error
    }
    
    setErrors(newErrors)
    
    if (Object.keys(newErrors).length > 0) {
      setStatus('❌ Please fix validation errors before proceeding')
      return
    }
    
    try {
      setStatus('🔄 Starting buyback & burn process...')
      
      // Step 1: Get quote
      toast.loading('Getting swap quote...', { id: 'buyback-process' })
      setStatus('📊 Getting quote from Jupiter...')
      const quote = await getQuote(inputMint, mint, amount, 50)
      
      if (!quote || !quote.routePlan) {
        throw new Error('Failed to get valid quote from Jupiter')
      }
      
      console.log('Quote received:', { 
        inputAmount: amount, 
        outputAmount: quote.outAmount,
        priceImpact: quote.priceImpactPct 
      })

      // Step 2: Build swap transaction
      toast.loading('Building swap transaction...', { id: 'buyback-process' })
      setStatus('🔨 Building swap transaction...')
      const swap = await getSwapTransaction(quote, publicKey.toBase58())
      
      if (!swap || !swap.swapTransaction) {
        throw new Error('Failed to build swap transaction')
      }
      
      const vtx = VersionedTransaction.deserialize(Buffer.from(swap.swapTransaction, 'base64'))

      // Step 3: Sign and send swap
      toast.loading('Signing swap transaction...', { id: 'buyback-process' })
      setStatus('✍️ Signing swap transaction...')
      const signed = await signTransaction(vtx)
      
      toast.loading('Sending swap transaction...', { id: 'buyback-process' })
      setStatus('📤 Sending swap transaction...')
      const sigSwap = await connection.sendRawTransaction(signed.serialize(), { 
        skipPreflight: false,
        preflightCommitment: 'confirmed'
      })
      
      toast.loading('Confirming swap...', { id: 'buyback-process' })
      setStatus('⏳ Confirming swap transaction...')
      await connection.confirmTransaction(sigSwap, 'confirmed')
      
      console.log('Swap completed:', sigSwap)
      setStatus(`✅ Swap completed: ${short(sigSwap)}`)
      toast.success(`Swap completed: ${short(sigSwap)}`, { id: 'buyback-process' })

      // Wait a bit for token account to update
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Step 4: Prepare burn
      toast.loading('Preparing burn transaction...', { id: 'burn-process' })
      setStatus('🔥 Preparing burn transaction...')
      
      const ata = await getAssociatedTokenAddress(new PublicKey(mint), publicKey)
      
      let acc
      try {
        acc = await connection.getTokenAccountBalance(ata)
      } catch (error) {
        throw new Error('Token account not found. The swap may not have completed successfully.')
      }
      
      if (!acc) throw new Error('ATA not found / no balance for mint after swap')
      
      const decimals = acc.value.decimals
      const amountToBurn = BigInt(acc.value.amount)
      
      if (amountToBurn === 0n) {
        throw new Error('No tokens available to burn. The swap may not have completed successfully.')
      }

      console.log('Burning tokens:', { amount: amountToBurn.toString(), decimals })
      
      const ix = createBurnCheckedInstruction(
        ata, 
        new PublicKey(mint), 
        publicKey, 
        Number(amountToBurn), 
        decimals
      )
      
      const tx = new Transaction().add(ix)
      tx.feePayer = publicKey
      const { blockhash } = await connection.getLatestBlockhash()
      tx.recentBlockhash = blockhash

      // Step 5: Sign and send burn
      toast.loading('Signing burn transaction...', { id: 'burn-process' })
      setStatus('✍️ Signing burn transaction...')
      const sigBurn = await sendTransaction(tx, connection)
      
      toast.loading('Confirming burn...', { id: 'burn-process' })
      setStatus('⏳ Confirming burn transaction...')
      await connection.confirmTransaction(sigBurn, 'confirmed')
      
      console.log('Burn completed:', sigBurn)
      setStatus(`🎉 Buyback & Burn completed! Swap: ${short(sigSwap)} | Burn: ${short(sigBurn)}`)
      toast.success(`🔥 Burn completed: ${short(sigBurn)}`, { id: 'burn-process' })
      toast.success('🎉 Buyback & Burn process completed successfully!')

    } catch (error: any) {
      console.error('Buyback & Burn error:', error)
      const errorMessage = error?.message || error
      setStatus(`❌ Error: ${errorMessage}`)
      toast.error(`❌ ${errorMessage}`, { id: 'buyback-process' })
      toast.dismiss('burn-process')
      
      // Log additional error details for debugging
      if (error.logs) {
        console.error('Transaction logs:', error.logs)
      }
    }
  }

  return (
    <div className="card space-y-3">
      <h2 className="text-lg font-semibold">Buyback & Burn</h2>
      <div className="grid md:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm opacity-80">Input asset (mint)</label>
          <input 
            className={`input ${errors.inputMint ? 'border-red-500' : ''}`} 
            value={inputMint} 
            onChange={e => {
              setInputMint(e.target.value)
              if (errors.inputMint) {
                setErrors(prev => ({ ...prev, inputMint: undefined }))
              }
            }} 
          />
          {errors.inputMint && <p className="text-xs text-red-500 mt-1">{errors.inputMint}</p>}
          <p className="text-xs opacity-60 mt-1">Default: SOL wrapper (So111…)</p>
        </div>
        <div>
          <label className="block text-sm opacity-80">Amount (base units)</label>
          <input 
            className={`input ${errors.amount ? 'border-red-500' : ''}`} 
            value={amount} 
            onChange={e => {
              setAmount(e.target.value)
              if (errors.amount) {
                setErrors(prev => ({ ...prev, amount: undefined }))
              }
            }} 
          />
          {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
          <p className="text-xs opacity-60 mt-1">E.g. per 0.01 SOL: 10000000 lamports</p>
        </div>
        <div className="flex items-end">
          <button className="btn w-full" disabled={!can} onClick={buybackBurn}>
            {publicKey ? 'Buyback & Burn' : 'Connetti wallet'}
          </button>
        </div>
      </div>
      <div className="text-sm opacity-80">{status}</div>
    </div>
  )
}
