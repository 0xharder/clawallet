/**
 * TypeScript Type Definitions for Solana Wallet Analyzer
 */

import { PublicKey } from "@solana/web3.js";

// ============================================================================
// Wallet & Balance Types
// ============================================================================

export interface WalletBalance {
    address: string;
    solBalance: number; // Native SOL balance
    solBalanceUSD: number; // SOL value in USD
    totalNetWorth: number; // Total portfolio value in SOL
    totalNetWorthUSD: number; // Total portfolio value in USD
    lastUpdated: Date;
}

export interface TokenAccount {
    mint: string; // Token mint address
    address: string; // Token account address
    balance: number; // Raw balance
    decimals: number;
    uiAmount: number; // Human-readable amount
}

// ============================================================================
// Token & Metadata Types
// ============================================================================

export interface TokenMetadata {
    mint: string;
    name: string;
    symbol: string;
    logoURI?: string;
    decimals: number;
    coingeckoId?: string;
    extensions?: Record<string, unknown>;
}

export interface TokenPrice {
    mint: string;
    price: number; // Price in USD
    priceChange24h?: number; // 24h price change percentage
    volume24h?: number;
    lastUpdated: Date;
}

export interface TokenMarketData {
    mint: string;
    marketcap: number;
    fdv?: number; // Fully diluted valuation
    volume24h: number;
    priceChange24h: number;
    liquidity?: number;
    holders?: number;
    lastUpdated: Date;
}

// ============================================================================
// Token Holdings & PnL Types
// ============================================================================

export interface TokenHolding {
    mint: string;
    name: string;
    symbol: string;
    logoURI?: string;
    balance: number; // UI amount
    decimals: number;
    currentPrice: number; // Current price in USD
    currentMarketcap: number;
    entryPrice?: number; // Estimated entry price
    entryMarketcap?: number; // Estimated entry marketcap
    valueUSD: number; // Current value in USD
    valueSOL: number; // Current value in SOL
    pnl?: number; // Unrealized PnL in USD
    pnlPercentage?: number; // Unrealized PnL percentage
}

export interface PnLData {
    totalPnL: number; // Total unrealized PnL in USD
    totalPnLPercentage: number;
    winners: number; // Number of profitable positions
    losers: number; // Number of losing positions
    holdings: TokenHolding[];
}

// ============================================================================
// Transaction Types
// ============================================================================

export interface SwapTransaction {
    signature: string;
    timestamp: number;
    blockTime: Date;
    type: "buy" | "sell";
    tokenIn: {
        mint: string;
        symbol: string;
        amount: number;
        uiAmount: number;
    };
    tokenOut: {
        mint: string;
        symbol: string;
        amount: number;
        uiAmount: number;
    };
    priceUSD?: number;
    marketcapAtTime?: number;
    success: boolean;
}

export interface ParsedTransaction {
    signature: string;
    timestamp: number;
    blockTime: Date;
    type: string;
    description: string;
    fee: number;
    feePayer: string;
    source?: string;
    events?: TransactionEvent[];
}

export interface TransactionEvent {
    type: string;
    source?: string;
    amount?: number;
    mint?: string;
    from?: string;
    to?: string;
}

// ============================================================================
// Alpha Score Types
// ============================================================================

export interface AlphaScore {
    winrate: number; // Percentage (0-100)
    totalTrades: number;
    wins: number;
    losses: number;
    rating: "Diamond Hands" | "Degen" | "Jeet";
    ratingColor: string; // Tailwind color class
    lastAnalyzed: Date;
    trades: SwapOutcome[];
}

export interface SwapOutcome {
    signature: string;
    timestamp: number;
    tokenMint: string;
    tokenSymbol: string;
    entryPrice: number;
    entryMarketcap: number;
    currentPrice?: number;
    currentMarketcap?: number;
    peakMarketcap?: number;
    isWin: boolean;
    winReason?: "reached_1m_mc" | "2x_profit" | "still_holding";
    pnlPercentage?: number;
}

// ============================================================================
// API Response Types
// ============================================================================

// Helius API Types
export interface HeliusTransactionResponse {
    signature: string;
    timestamp: number;
    slot: number;
    fee: number;
    feePayer: string;
    type: string;
    description: string;
    source: string;
    events?: HeliusEvent[];
    nativeTransfers?: HeliusNativeTransfer[];
    tokenTransfers?: HeliusTokenTransfer[];
    accountData?: HeliusAccountData[];
}

export interface HeliusEvent {
    type: string;
    source?: string;
    amount?: number;
    mint?: string;
    [key: string]: unknown;
}

export interface HeliusNativeTransfer {
    fromUserAccount: string;
    toUserAccount: string;
    amount: number;
}

export interface HeliusTokenTransfer {
    fromUserAccount: string;
    toUserAccount: string;
    fromTokenAccount: string;
    toTokenAccount: string;
    tokenAmount: number;
    mint: string;
    tokenStandard?: string;
}

export interface HeliusAccountData {
    account: string;
    nativeBalanceChange: number;
    tokenBalanceChanges?: HeliusTokenBalanceChange[];
}

export interface HeliusTokenBalanceChange {
    mint: string;
    rawTokenAmount: {
        tokenAmount: string;
        decimals: number;
    };
    userAccount: string;
}

// Birdeye API Types
export interface BirdeyeTokenResponse {
    success: boolean;
    data: {
        address: string;
        decimals: number;
        symbol: string;
        name: string;
        logoURI?: string;
        extensions?: Record<string, unknown>;
    };
}

export interface BirdeyePriceResponse {
    success: boolean;
    data: {
        value: number;
        updateUnixTime: number;
        updateHumanTime: string;
        priceChange24h?: number;
    };
}

export interface BirdeyeMarketDataResponse {
    success: boolean;
    data: {
        address: string;
        mc: number; // Market cap
        v24h: number; // 24h volume
        v24hChangePercent: number;
        liquidity: number;
        holder: number;
        price: number;
        priceChange24h: number;
        updateUnixTime: number;
    };
}

export interface BirdeyeMultiPriceResponse {
    success: boolean;
    data: Record<string, {
        value: number;
        updateUnixTime: number;
    }>;
}

// ============================================================================
// Dashboard State Types
// ============================================================================

export interface DashboardState {
    walletAddress: string | null;
    isLoading: boolean;
    error: string | null;
    walletBalance: WalletBalance | null;
    tokenHoldings: TokenHolding[];
    alphaScore: AlphaScore | null;
    transactions: SwapTransaction[];
}

// ============================================================================
// Utility Types
// ============================================================================

export type WalletAddress = string | PublicKey;

export interface ApiError {
    message: string;
    code?: string;
    statusCode?: number;
}

export interface CacheEntry<T> {
    data: T;
    timestamp: number;
    expiresAt: number;
}
