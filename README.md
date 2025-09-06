# AshFlow — Finished Build (Buyback & Burn on Solana)

**AshFlow** è un sito completo che replica (e generalizza) la logica di *deflationaryusd.fun*:
- **Buyback & Burn** da browser (firmi con il tuo wallet).
- **Automazione** con un worker Node che esegue buyback+burn a intervalli usando Jupiter.
- **Dashboard** con ultimi burn e link Solscan.

> ⚠️ **Produzione**: usa chiavi in modo sicuro, RPC affidabile, e preferibilmente un **vault PDA** on-chain per gestire le fee. Questo repo funziona subito in modalità *MVP funzionale*.

## Struttura
```
AshFlow-Full/
├─ README.md
├─ web/                # Vite + React + TS + Tailwind + Wallet Adapter + SPL Burn + Jupiter swap
└─ worker/             # Automazione buyback+burn (Node + Jupiter + SPL burn)
```

## Requisiti
- Node 18+
- Un RPC Solana mainnet (Helius/QuickNode/…).
- Un wallet (Phantom/Solflare) per l'uso via browser.
- Per il worker: un keypair JSON (NON committare) con fondi per le fee.

## Setup Frontend
```bash
cd web
cp .env.example .env
# configura:
# VITE_RPC_URL=
# VITE_MINT=         # mint del tuo token (SPL/Token-2022 supportato per burn_checked)
# VITE_INPUT_MINT=So11111111111111111111111111111111111111112   # SOL come input default
npm install
npm run dev
```

## Setup Worker (Automazione)
```bash
cd worker
cp .env.example .env
# configura variabili nel file .env
npm install
npm run build
npm run start
```

## Variabili d'Ambiente principali
### web/.env
```
VITE_RPC_URL=
VITE_CLUSTER=mainnet-beta
VITE_MINT=
VITE_INPUT_MINT=So11111111111111111111111111111111111111112
VITE_JUP_BASE=https://quote-api.jup.ag/v6
VITE_SOLSCAN_BASE=https://solscan.io
```

### worker/.env
```
RPC_URL=
CLUSTER=mainnet-beta
MINT=
INPUT_MINT=So11111111111111111111111111111111111111112
FEE_VAULT=        # opzionale: account fee da cui attingere SOL
BURN_FROM=wallet  # wallet | associated   (da quale account token bruciare)
THRESHOLD_LAMPORTS=10000000   # 0.01 SOL
INTERVAL_SEC=60
JUP_BASE=https://quote-api.jup.ag/v6
WALLET_KEYPAIR=./keypair.json
SLIPPAGE_BPS=50
PERCENT_TO_SPEND_BP=10000     # 100% (in basis points)
```

## Flusso Buyback & Burn (browser)
1) Connetti wallet → scegli **MINT**, **input asset** (SOL/USDC) e **amount**.
2) Clicca **Buyback & Burn** → AshFlow:
   - chiede una **quote** a Jupiter,
   - recupera la **swap transaction**,
   - te la fa **firmare e inviare**,
   - calcola i token ricevuti e firma una **burnChecked** dal tuo ATA.
3) Vedi le prove on-chain nella tabella.

Buon burn 🔥
