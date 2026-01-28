"use client";

import { useState } from "react";
import { Search, TrendingUp, TrendingDown } from "lucide-react";

interface TokenHolding {
  mint: string;
  name: string;
  symbol: string;
  logoURI?: string;
  balance: number;
  valueUSD: number;
  valueSOL: number;
  currentPrice: number;
}

interface AlphaScore {
  winrate: number;
  totalTrades: number;
  wins: number;
  losses: number;
  rating: string;
  ratingColor: string;
}

interface WalletData {
  walletAddress: string;
  solBalance: number;
  tokenHoldings: TokenHolding[];
  alphaScore: AlphaScore;
}

export default function Home() {
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [walletData, setWalletData] = useState<WalletData | null>(null);

  const handleSearch = async () => {
    if (!walletAddress.trim()) {
      setError("Please enter a wallet address");
      return;
    }

    setLoading(true);
    setError(null);
    setWalletData(null);

    try {
      console.log("Fetching wallet data for:", walletAddress);

      const response = await fetch(`/api/wallet?address=${encodeURIComponent(walletAddress)}`);

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch wallet data");
      }

      const data = await response.json();
      console.log("Received data:", data);

      setWalletData({
        walletAddress: data.walletAddress,
        solBalance: data.walletBalance?.solBalance || 0,
        tokenHoldings: data.tokenHoldings || [],
        alphaScore: data.alphaScore,
      });
    } catch (err) {
      console.error("Error:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch wallet data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 bg-background">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            clawallet
          </h1>
          <p className="text-muted-foreground text-lg">
            Analyze any Solana wallet - View holdings, balances, and Alpha Reaction Score
          </p>
          <p className="text-sm text-muted-foreground/70">
            by <a href="https://twitter.com/0xHarder" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-semibold">@0xHarder</a>
          </p>
        </div>

        {/* Search Input */}
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2">
            <input
              type="text"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Enter Solana wallet address..."
              className="flex-1 px-4 py-3 rounded-lg bg-card border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              disabled={loading}
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              {loading ? "Scanning..." : "Scan"}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto p-4 bg-destructive/10 border border-destructive rounded-lg">
            <p className="text-destructive text-center">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-muted-foreground">Loading wallet data...</p>
          </div>
        )}

        {/* Wallet Data */}
        {walletData && !loading && (
          <div className="space-y-6">
            {/* Wallet Info & Alpha Score Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Wallet Info */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Wallet Information</h2>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Address:</span>
                    <span className="font-mono text-sm">{walletData.walletAddress.slice(0, 8)}...{walletData.walletAddress.slice(-8)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">SOL Balance:</span>
                    <span className="font-bold text-primary">{walletData.solBalance.toFixed(4)} SOL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Token Accounts:</span>
                    <span className="font-bold">{walletData.tokenHoldings.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">With Balance:</span>
                    <span className="font-bold text-accent">
                      {walletData.tokenHoldings.filter(t => t.balance > 0).length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Alpha Score */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Alpha Reaction Score</h2>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-5xl font-bold mb-2">
                      <span className={walletData.alphaScore.ratingColor}>
                        {walletData.alphaScore.winrate.toFixed(0)}%
                      </span>
                    </div>
                    <div className="inline-block px-4 py-1 bg-primary/10 rounded-full">
                      <span className={`font-semibold ${walletData.alphaScore.ratingColor}`}>
                        {walletData.alphaScore.rating}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-2xl font-bold">{walletData.alphaScore.wins}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">Wins</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-red-500 mb-1">
                        <TrendingDown className="w-4 h-4" />
                        <span className="text-2xl font-bold">{walletData.alphaScore.losses}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">Losses</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Token Holdings Table */}
            {walletData.tokenHoldings.length > 0 ? (
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <div className="p-6 border-b border-border">
                  <h2 className="text-xl font-bold">Token Holdings</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-4 font-semibold">Token</th>
                        <th className="text-right p-4 font-semibold">Balance</th>
                        <th className="text-right p-4 font-semibold">Price</th>
                        <th className="text-right p-4 font-semibold">Value (USD)</th>
                        <th className="text-right p-4 font-semibold">Value (SOL)</th>
                        <th className="text-center p-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {walletData.tokenHoldings.map((token, index) => {
                        const hasBalance = token.balance > 0;
                        return (
                          <tr
                            key={token.mint}
                            className={`${index % 2 === 0 ? "bg-muted/20" : ""} ${!hasBalance ? "opacity-50" : ""}`}
                          >
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                {token.logoURI ? (
                                  <img src={token.logoURI} alt={token.symbol} className="w-8 h-8 rounded-full" />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <span className="text-xs font-bold text-primary">{token.symbol.slice(0, 2)}</span>
                                  </div>
                                )}
                                <div>
                                  <div className="font-semibold flex items-center gap-2">
                                    {token.symbol}
                                    {!hasBalance && (
                                      <span className="text-xs px-2 py-0.5 bg-muted rounded text-muted-foreground">Empty</span>
                                    )}
                                  </div>
                                  <div className="text-xs text-muted-foreground">{token.name}</div>
                                </div>
                              </div>
                            </td>
                            <td className="text-right p-4 font-mono">
                              {hasBalance ? token.balance.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "0"}
                            </td>
                            <td className="text-right p-4 font-mono text-muted-foreground">
                              {token.currentPrice > 0 ? `$${token.currentPrice.toFixed(4)}` : "—"}
                            </td>
                            <td className="text-right p-4 font-mono font-semibold">
                              {token.valueUSD > 0 ? `$${token.valueUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
                            </td>
                            <td className="text-right p-4 font-mono text-accent">
                              {token.valueSOL > 0 ? `${token.valueSOL.toFixed(4)} SOL` : "—"}
                            </td>
                            <td className="text-center p-4">
                              {hasBalance ? (
                                <a
                                  href={`https://jup.ag/swap/SOL-${token.mint}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block px-4 py-1.5 bg-accent hover:bg-accent/90 text-accent-foreground rounded text-sm font-semibold"
                                >
                                  Trade
                                </a>
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-lg p-12 text-center">
                <p className="text-muted-foreground">No token holdings found in this wallet</p>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!walletData && !loading && !error && (
          <div className="text-center py-20">
            <div className="bg-card border border-border rounded-lg p-12 max-w-2xl mx-auto">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Search className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground">
                Enter a Solana wallet address above to view detailed holdings and Alpha Reaction Score
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
