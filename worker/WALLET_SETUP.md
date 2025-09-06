# Wallet Setup Guide

## Important Security Notice

The `keypair.json` and `wallet.json` files have been removed from this repository for security reasons. These files contain private keys and should NEVER be committed to version control.

## Setting Up Your Wallet

Before running the worker, you need to create your wallet files:

### 1. Generate a new keypair

```bash
# Install Solana CLI if not already installed
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"

# Generate a new keypair
solana-keygen new --outfile keypair.json
```

### 2. Create wallet.json

Copy the content from `keypair.json` to `wallet.json`:

```bash
cp keypair.json wallet.json
```

### 3. Fund your wallet

Make sure your wallet has sufficient SOL for:
- Transaction fees
- Token buybacks
- System operations

```bash
# Check your wallet balance
solana balance keypair.json

# Get your wallet address
solana address -k keypair.json
```

### 4. Security Best Practices

- ✅ Keep wallet files local only
- ✅ Use environment variables for sensitive data
- ✅ Regular backup of wallet files (securely)
- ❌ Never commit wallet files to Git
- ❌ Never share private keys
- ❌ Never store keys in plain text online

### 5. Environment Configuration

Update your `.env` file with the correct addresses:

```env
# Your fee collection wallet address
FEE_VAULT=your_wallet_address_here

# Target token to burn
TOKEN_MINT=your_token_mint_address

# Other configuration...
```

## Troubleshooting

If you encounter issues:

1. **"Wallet file not found"**: Make sure `keypair.json` and `wallet.json` exist in the worker directory
2. **"Insufficient funds"**: Fund your wallet with SOL
3. **"Invalid keypair"**: Regenerate your keypair using Solana CLI

For more help, check the main README.md file.