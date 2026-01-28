# 🐾 clawallet

**Analyze any Solana wallet - View holdings, balances, and Alpha Reaction Score**

A powerful Solana wallet analyzer built with Next.js 14, featuring real-time token data, comprehensive metadata, and alpha score calculations.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/clawallet)

## ✨ Features

### 🔍 Wallet Analysis
- **Real-time SOL Balance** - Instant wallet balance checking
- **Token Holdings** - Complete list of all SPL tokens
- **Multi-source Metadata** - Accurate token names, symbols, and logos from:
  - Jupiter Token List (1000+ verified tokens)
  - On-chain Metaplex metadata
  - IPFS/Arweave metadata URIs

### 📊 Alpha Reaction Score
- **Win Rate Calculation** - Track trading performance
- **Rating System** - Degen, Diamond Hands, or Jeet
- **Visual Statistics** - Wins vs Losses breakdown

### 💎 Token Display
- **Comprehensive Table** - All token accounts with balance status
- **Value Tracking** - USD and SOL value calculations
- **Direct Trading** - One-click Jupiter swap integration
- **Smart Filtering** - Highlight tokens with balance

### 🎨 Modern UI
- **Dark Mode** - Beautiful gradient design
- **Responsive** - Works on all devices
- **Fast Loading** - Optimized performance
- **Real-time Updates** - Live data fetching

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/clawallet.git
cd clawallet
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables** (optional)
```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_HELIUS_API_KEY=your_helius_api_key_here
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

4. **Run development server**
```bash
npm run dev
```

5. **Open browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## 📦 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Blockchain:** Solana Web3.js
- **UI Components:** Custom components with Radix UI primitives
- **Icons:** Lucide React
- **Deployment:** Vercel

## 🔧 API Integration

### Token Metadata Sources
1. **Jupiter Token List** - Primary source for verified tokens
2. **Metaplex Metadata** - On-chain SPL token metadata
3. **Metadata URI** - IPFS/Arweave hosted metadata

### RPC Endpoints
- Default: Solana public RPC
- Optional: Helius RPC for enhanced performance

## 📱 Usage

1. **Enter Wallet Address**
   - Paste any Solana wallet address in the search bar
   - Example: `REKT7KtF38fGoCxaCfusaZq1tVk9CUCDAiDdZdz186L`

2. **View Results**
   - SOL balance and token count
   - Alpha Reaction Score
   - Complete token holdings table

3. **Trade Tokens**
   - Click "Trade" button on any token
   - Opens Jupiter swap interface in new tab

## 🌐 Deployment

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/clawallet)

Or manually:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## 🛠️ Development

### Project Structure
```
clawallet/
├── app/
│   ├── api/
│   │   └── wallet/
│   │       └── route.ts          # Wallet data API endpoint
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main page
│   └── globals.css               # Global styles
├── components/
│   └── ui/                       # UI components
├── lib/
│   ├── api/                      # API integrations
│   ├── analytics/                # Alpha score calculations
│   ├── solana/                   # Solana utilities
│   └── types/                    # TypeScript types
└── public/                       # Static assets
```

### Available Scripts

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**@0xHarder**
- Twitter: [@0xHarder](https://twitter.com/0xHarder)

## 🙏 Acknowledgments

- [Solana](https://solana.com/) - Blockchain platform
- [Jupiter](https://jup.ag/) - Token swap aggregator
- [Helius](https://helius.dev/) - Solana RPC provider
- [Next.js](https://nextjs.org/) - React framework
- [Vercel](https://vercel.com/) - Deployment platform

## 📊 Features Roadmap

- [ ] Historical transaction analysis
- [ ] PnL tracking with entry prices
- [ ] Portfolio value charts
- [ ] Token price alerts
- [ ] Multi-wallet comparison
- [ ] Export data to CSV
- [ ] Wallet watchlist

## 🐛 Known Issues

- Token metadata fetching may be slow for unknown tokens (on-chain lookup)
- Some tokens may not have logos if not in Jupiter list

## 💬 Support

For support, please open an issue on GitHub or reach out on Twitter [@0xHarder](https://twitter.com/0xHarder)

---

**Made with ❤️ for the Solana community**
