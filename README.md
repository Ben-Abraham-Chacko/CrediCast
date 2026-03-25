# CrediCast — Predict. Earn. Build Reputation.

The first accessible, reputation-based prediction market on Shardeum EVM Testnet.

[![Built on Shardeum](https://img.shields.io/badge/Built%20on-Shardeum-6366f1?style=for-the-badge)](https://shardeum.org)
[![WCAG 2.1 Compliant](https://img.shields.io/badge/WCAG-2.1%20AA-10b981?style=for-the-badge)](https://www.w3.org/WAI/WCAG21/quickref/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.x-cyan?style=for-the-badge&logo=solidity)](https://soliditylang.org)
[![React](https://img.shields.io/badge/React-Vite-61dafb?style=for-the-badge&logo=react)](https://vitejs.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

---

## Live Demo

| Resource | Link |
|---|---|
| Frontend (Vercel) | [credi-cast.vercel.app](https://credi-cast.vercel.app) |
| Smart Contract | [0x678030e2F30aa5E84e0a1248fbB2b613bE605D09](https://explorer-mezame.shardeum.org/address/0x678030e2F30aa5E84e0a1248fbB2b613bE605D09) |
| Block Explorer | [Shardeum MezAme Explorer](https://explorer-mezame.shardeum.org) |

---

## What is CrediCast?

CrediCast is a decentralized prediction market built on Shardeum EVM Testnet. Users create predictions, place SHM bets on outcomes, and earn an on-chain credibility score based on their prediction accuracy over time.

Unlike traditional prediction markets that only reward winners with money, CrediCast rewards expertise and consistency — building a reputation layer on top of financial incentives.

---

## Key Features

### On-Chain Credibility Score System
Every user has a dynamic credibility score stored on-chain. Correct predictions increase your score; incorrect ones decrease it. This creates a merit-based reputation layer that persists across all predictions — your track record matters.

### WCAG 2.1 Accessibility Compliance
CrediCast is built with Web Content Accessibility Guidelines (WCAG) 2.1 AA compliance — making it one of the first accessible Web3 dApps on Shardeum. This includes:
- Full keyboard navigation support
- Screen reader compatibility (ARIA labels throughout)
- Sufficient color contrast ratios (4.5:1 minimum)
- Focus indicators on all interactive elements
- Semantic HTML structure

### Admin Dashboard
A dedicated admin panel for platform governance:
- Resolve predictions with verified outcomes
- Monitor platform-wide stats (total volume, users, predictions)
- Collect and withdraw platform fees
- Cancel predictions if needed

### Live Leaderboard
A real-time leaderboard ranked by credibility score — driving competition, retention, and social engagement across the platform.

### Platform Economics
- Configurable platform fee percentage
- Automated fee accumulation on every bet
- Admin-controlled fee withdrawal
- Transparent on-chain accounting

---

## How It Works

```
1. CREATE  ->  Any user creates a prediction with a question, category, and deadline
2. BET     ->  Users place SHM bets on YES or NO outcomes
3. RESOLVE ->  Admin resolves the prediction with the correct outcome after deadline
4. CLAIM   ->  Winners claim proportional rewards from the total pool
```

Credibility scores update automatically on resolution — winners go up, losers go down.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Smart Contract | Solidity, Hardhat |
| Frontend | React + Vite |
| Web3 Integration | ethers.js v6 |
| Wallet | MetaMask |
| Network | Shardeum EVM Testnet (MezAme) |
| Deployment | Vercel |
| Styling | CSS + Framer Motion |

---

## Network Configuration

| Field | Value |
|---|---|
| Network Name | Shardeum EVM Testnet |
| RPC URL | `https://api-mezame.shardeum.org` |
| Chain ID | `8119` |
| Currency Symbol | `SHM` |
| Block Explorer | `https://explorer-mezame.shardeum.org` |

---

## Getting Started

### Prerequisites
- Node.js v18 or v20
- Git
- MetaMask browser extension

### Installation

```bash
# Clone the repository
git clone https://github.com/Ben-Abraham-Chacko/CrediCast.git
cd CrediCast

# Install contract dependencies
npm install

# Copy environment file
cp .env.example .env
# Add your wallet private key to .env
```

### Deploy Contract

```bash
# Compile
npm run compile

# Deploy to Shardeum testnet
npm run deploy
```

### Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Project Structure

```
CrediCast/
├── contracts/
│   └── CrediCast.sol          # Main prediction market contract
├── scripts/
│   └── deploy.js              # Deployment script
├── hardhat.config.js          # Hardhat + Shardeum config
├── frontend/
│   └── src/
│       ├── components/        # Reusable UI components
│       ├── context/           # Web3 + Accessibility context
│       ├── hooks/             # usePredictions, usePlatformStats
│       ├── pages/             # Home, Predictions, Detail, Admin, Leaderboard
│       └── utils/
│           ├── contract.js    # ABI, address, network config
│           └── helpers.js     # Utility functions
└── README.md
```

---

## Security Notes

- Never commit your `.env` file — it contains your private key
- Use `.env.example` as a template
- Platform fee is configurable but capped in contract logic
- Admin functions are protected by `onlyAdmin` modifier

---

## Roadmap

- Mobile-responsive PWA
- DAO governance for resolution disputes
- More prediction categories (Sports, Politics, Science)
- Mainnet deployment on Shardeum
- NFT badges for top credibility scorers
- Oracle integration for auto-resolution

---

## Built With

- [Shardeum](https://shardeum.org) — EVM-compatible L1 blockchain
- [Hardhat](https://hardhat.org) — Smart contract development
- [ethers.js](https://ethers.org) — Web3 library
- [Framer Motion](https://www.framer.com/motion/) — Animations
- Shardeum Starter Kit as the base template

---

## License

MIT © [Ben Abraham Chacko](https://github.com/Ben-Abraham-Chacko)
