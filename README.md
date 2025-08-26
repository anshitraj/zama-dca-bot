# Privacy DCA Vault - Backend + Contracts + Keeper + Indexer

A production-ready backend and smart contracts for a privacy-preserving DCA (Dollar Cost Averaging) bot on Zama FHEVM, batching USDC→WETH swaps on Sepolia with k-anonymity guarantees.

## 🏗️ Architecture

This repository contains a complete privacy-preserving DCA system:

- **Frontend**: React app with privacy-focused UI (already implemented)
- **Smart Contracts**: FHEVM-enabled vault with encrypted batch processing
- **Backend API**: Fastify server with real-time WebSocket updates
- **Event Indexer**: Prisma-based blockchain event tracking
- **Keeper**: Automated batch processing trigger

## 🔐 Privacy Features

- **k-anonymity**: Minimum batch size of 10 users before processing
- **Encrypted amounts**: User DCA amounts remain encrypted on-chain
- **Private balances**: WETH allocations stored as encrypted values
- **Uniform calldata**: All users trigger identical transaction patterns
- **Time-based fallback**: Processes after 5 minutes even if k threshold not met

## 📁 Project Structure

```
private-dca-vault-main/
├── contracts/           # Hardhat + FHEVM smart contracts
│   ├── contracts/      # Solidity contracts
│   ├── scripts/        # Deployment scripts
│   └── test/           # Contract tests
├── backend/            # Fastify API + Prisma indexer
│   ├── src/           # TypeScript source
│   └── prisma/        # Database schema
├── keeper/             # Batch processing worker
│   └── src/           # Keeper logic
└── src/                # Frontend React app
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm run bootstrap
```

### 2. Deploy Smart Contracts

```bash
# Copy environment file
cp contracts/env.example contracts/.env
# Edit with your Sepolia RPC and private key

# Compile and deploy
npm -w contracts run compile
npm -w contracts run deploy:sepolia
# Note the deployed vault address
```

### 3. Start Backend

```bash
# Copy environment file
cp backend/env.example backend/.env
# Set RPC_URL and VAULT_ADDRESS

# Setup database
npm -w backend run prisma:generate
npm -w backend run prisma:push

# Start API server
npm -w backend run dev
# API available at http://localhost:8787
```

### 4. Start Keeper

```bash
# Copy environment file
cp keeper/env.example keeper/.env
# Set RPC_URL, PRIVATE_KEY, and VAULT_ADDRESS

# Start keeper worker
npm -w keeper run dev
```

### 5. Run Everything Together

```bash
npm run dev  # Starts both backend and keeper
```

## 🔌 API Endpoints

- `GET /health` - Health check
- `GET /vault/batches` - Recent batch history
- `GET /vault/summary` - Aggregate statistics
- `WS /vault/stream` - Real-time batch updates

## 🌐 Frontend Integration

Your existing frontend can now connect to the backend:

```typescript
// API calls
const batches = await fetch("http://localhost:8787/vault/batches").then((r) =>
  r.json()
);
const summary = await fetch("http://localhost:8787/vault/summary").then((r) =>
  r.json()
);

// WebSocket for real-time updates
const ws = new WebSocket("ws://localhost:8787/vault/stream");
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === "batch") {
    console.log("New batch:", data.data);
  }
};
```

## 🔧 Configuration

### Environment Variables

**Contracts:**

- `SEPOLIA_RPC`: Sepolia RPC endpoint
- `PRIVATE_KEY`: Deployment wallet private key

**Backend:**

- `RPC_URL`: Sepolia RPC endpoint
- `VAULT_ADDRESS`: Deployed vault contract address
- `PORT`: API server port (default: 8787)

**Keeper:**

- `RPC_URL`: Sepolia RPC endpoint
- `PRIVATE_KEY`: Keeper wallet private key
- `VAULT_ADDRESS`: Deployed vault contract address
- `CHECK_INTERVAL_MS`: Polling interval (default: 10000)
- `THRESHOLD_K`: k-anonymity threshold (default: 10)
- `MAX_DELAY_SEC`: Max delay before processing (default: 300)

## 🧪 Testing

```bash
# Run contract tests
npm run test

# Run with gas reporting
npx hardhat test --network hardhat

# Run with coverage
npx hardhat coverage
```

## 🚨 Security Notes

- **Keeper wallet**: Use a dedicated EOA with minimal permissions
- **Private keys**: Never commit private keys to version control
- **Address verification**: Verify all contract addresses on Sepolia
- **Access control**: Consider adding owner controls for MIN_BATCH/MAX_DELAY

## 🔮 Future Enhancements

- **Quote adapters**: Support for multiple DEX aggregators
- **Balmy integration**: Toggle between different swap strategies
- **Buy-the-dip rules**: Dynamic DCA based on market conditions
- **Chainlink automation**: Replace keeper with decentralized automation
- **Multi-chain support**: Extend to other FHEVM-enabled networks

## 📚 How It Works

### 1. User Submission

Users submit encrypted DCA amounts using the Relayer SDK. The frontend encrypts the amount and sends it to the contract with a zero-knowledge proof.

### 2. Batch Accumulation

The contract accumulates encrypted amounts until either:

- 10 users have submitted intents (k-anonymity)
- 5 minutes have elapsed (time-based fallback)

### 3. Decryption Request

When ready, the contract requests decryption of the total batch amount from Zama's FHE network.

### 4. Batch Processing

Once decrypted, the contract:

- Swaps the total USDC for WETH via Uniswap
- Calculates encrypted WETH shares for each user
- Updates encrypted balances

### 5. User Withdrawal

Users can withdraw their WETH shares, which decrypts their balance on-chain.

## 🛠️ Development

### Adding New Features

```bash
# Install additional dependencies
npm -w contracts i -D hardhat-gas-reporter solidity-coverage eslint
npm -w backend i -D nodemon
npm -w keeper i -D nodemon
```

### Production Deployment

```bash
# Build all components
npm run build

# Start with PM2
npm i -g pm2
pm2 start npm --name dca-api --workspace backend -- run start
pm2 start npm --name dca-keeper --workspace keeper -- run start
pm2 save
```

## 📄 License

BSD-3-Clause-Clear

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For questions or issues, please open a GitHub issue or reach out to the development team.
