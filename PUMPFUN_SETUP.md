# 🚀 AshFlow + PumpFun Integration Guide

## 📋 Setup Completo per Memecoin

### 🎯 Obiettivo
Configurare AshFlow per utilizzare automaticamente le **fee generate dal trading** della tua memecoin su PumpFun per eseguire **buyback e burn** automatici.

### ⚙️ Configurazione Richiesta

#### 1. **Ottieni gli Indirizzi Necessari**

**A. Indirizzo del tuo Token Memecoin:**
```
- Vai su PumpFun
- Trova la tua memecoin
- Copia l'indirizzo del token mint
```

**B. Indirizzo del Fee Vault:**
```
- Questo è l'indirizzo dove PumpFun deposita le tue fee
- Solitamente è un indirizzo associato al tuo wallet creator
- Controlla la documentazione PumpFun o contatta il supporto
```

#### 2. **Modifica worker/.env**

```env
# Sostituisci con i tuoi indirizzi reali
FEE_VAULT=TuoIndirizzoFeeVaultPumpFun
MINT=IndirizzoDelTuoTokenMemecoin

# Parametri ottimizzati per memecoin
THRESHOLD_LAMPORTS=50000000    # 0.05 SOL
PERCENT_TO_SPEND_BP=10000      # 100% delle fee
INTERVAL_SEC=1800              # Check ogni 30 minuti
```

### 🔄 Come Funziona

1. **Trading su PumpFun** → Fee accumulate nel vault
2. **AshFlow monitora** il fee vault ogni 30 minuti
3. **Quando fee ≥ 0.05 SOL** → Esegue buyback automatico
4. **Compra il tuo token** con le fee via Jupiter
5. **Brucia i token** → Riduce supply permanentemente

### 📊 Vantaggi

- ✅ **Zero costi personali** - Usa solo le fee generate
- ✅ **Automatico 24/7** - Nessun intervento manuale
- ✅ **Deflazione costante** - Supply sempre in diminuzione
- ✅ **Trasparente** - Tutti i burn sono visibili on-chain
- ✅ **Valore crescente** - Meno supply = prezzo più alto

### 🚨 Checklist Pre-Lancio

- [ ] Fee vault configurato correttamente
- [ ] Mint address del token impostato
- [ ] Parametri ottimizzati per memecoin
- [ ] Worker compilato e testato
- [ ] Wallet con permessi di burn

### 🔧 Comandi Utili

```bash
# Ricompila dopo modifiche
npm run build

# Avvia worker
npm start

# Controlla logs
tail -f logs/worker.log
```

### 💡 Tips per Massimizzare l'Efficacia

1. **Comunica la funzionalità** ai tuoi holder
2. **Mostra i burn** sui social per trasparenza
3. **Monitora le metriche** di supply reduction
4. **Ajusta i parametri** in base al volume

---

**🎯 Risultato:** Un sistema automatico che trasforma il volume di trading in valore aggiunto per tutti i holder!