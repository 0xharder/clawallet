/**
 * PnL (Profit and Loss) Calculator
 * Calculate unrealized PnL for token holdings
 */

import type { TokenHolding, PnLData, SwapTransaction } from "../types";
import { getTokenPrice, getTokenMarketData } from "../api/birdeye";

/**
 * Calculate unrealized PnL for a single token holding
 * @param token - Token holding data
 * @param entryPrice - Estimated entry price (optional)
 * @param entryMarketcap - Estimated entry marketcap (optional)
 * @returns TokenHolding with PnL data
 */
export function calculateTokenPnL(
    token: TokenHolding,
    entryPrice?: number,
    entryMarketcap?: number
): TokenHolding {
    if (!entryPrice || entryPrice === 0) {
        // Cannot calculate PnL without entry price
        return {
            ...token,
            pnl: undefined,
            pnlPercentage: undefined,
        };
    }

    const currentValue = token.balance * token.currentPrice;
    const entryValue = token.balance * entryPrice;
    const pnl = currentValue - entryValue;
    const pnlPercentage = ((currentValue - entryValue) / entryValue) * 100;

    return {
        ...token,
        entryPrice,
        entryMarketcap,
        pnl,
        pnlPercentage,
    };
}

/**
 * Estimate entry price and marketcap from transaction history
 * @param tokenMint - Token mint address
 * @param transactions - Swap transactions involving this token
 * @returns Object with estimated entry price and marketcap
 */
export function estimateEntryData(
    tokenMint: string,
    transactions: SwapTransaction[]
): { entryPrice?: number; entryMarketcap?: number } {
    // Find the first buy transaction for this token
    const firstBuy = transactions
        .filter((tx) => tx.type === "buy" && tx.tokenIn.mint === tokenMint)
        .sort((a, b) => a.timestamp - b.timestamp)[0];

    if (!firstBuy) {
        return {};
    }

    // Estimate entry price from the swap ratio
    // Price = (amount of SOL spent) / (amount of token received)
    const solSpent = firstBuy.tokenOut.uiAmount;
    const tokenReceived = firstBuy.tokenIn.uiAmount;

    if (tokenReceived === 0) {
        return {};
    }

    const entryPrice = solSpent / tokenReceived;

    return {
        entryPrice,
        entryMarketcap: firstBuy.marketcapAtTime,
    };
}

/**
 * Calculate total PnL for all holdings
 * @param holdings - Array of token holdings with PnL data
 * @returns PnLData summary
 */
export function calculateTotalPnL(holdings: TokenHolding[]): PnLData {
    let totalPnL = 0;
    let totalCurrentValue = 0;
    let totalEntryValue = 0;
    let winners = 0;
    let losers = 0;

    for (const holding of holdings) {
        if (holding.pnl !== undefined) {
            totalPnL += holding.pnl;

            if (holding.pnl > 0) {
                winners++;
            } else if (holding.pnl < 0) {
                losers++;
            }

            if (holding.entryPrice) {
                totalCurrentValue += holding.balance * holding.currentPrice;
                totalEntryValue += holding.balance * holding.entryPrice;
            }
        }
    }

    const totalPnLPercentage = totalEntryValue > 0
        ? ((totalCurrentValue - totalEntryValue) / totalEntryValue) * 100
        : 0;

    return {
        totalPnL,
        totalPnLPercentage,
        winners,
        losers,
        holdings,
    };
}

/**
 * Enrich token holdings with current prices and market data
 * @param tokenMints - Array of token mint addresses
 * @param balances - Map of mint to balance (UI amount)
 * @returns Promise<TokenHolding[]>
 */
export async function enrichTokenHoldings(
    tokenMints: string[],
    balances: Map<string, number>
): Promise<TokenHolding[]> {
    const holdings: TokenHolding[] = [];

    for (const mint of tokenMints) {
        try {
            const balance = balances.get(mint) || 0;

            // Fetch price and market data
            const [priceData, marketData] = await Promise.all([
                getTokenPrice(mint),
                getTokenMarketData(mint),
            ]);

            holdings.push({
                mint,
                name: "Unknown", // Will be enriched with metadata
                symbol: "UNKNOWN",
                balance,
                decimals: 9, // Default, will be updated
                currentPrice: priceData.price,
                currentMarketcap: marketData.marketcap,
                valueUSD: balance * priceData.price,
                valueSOL: 0, // Will be calculated with SOL price
            });
        } catch (error) {
            console.error(`Error enriching token ${mint}:`, error);
        }
    }

    return holdings;
}

/**
 * Calculate PnL for all holdings with transaction history
 * @param holdings - Token holdings
 * @param transactions - Swap transaction history
 * @returns Promise<PnLData>
 */
export async function calculatePortfolioPnL(
    holdings: TokenHolding[],
    transactions: SwapTransaction[]
): Promise<PnLData> {
    const enrichedHoldings = holdings.map((holding) => {
        const entryData = estimateEntryData(holding.mint, transactions);
        return calculateTokenPnL(holding, entryData.entryPrice, entryData.entryMarketcap);
    });

    return calculateTotalPnL(enrichedHoldings);
}

/**
 * Format PnL for display
 * @param pnl - PnL value in USD
 * @returns Formatted string with + or - prefix
 */
export function formatPnL(pnl: number): string {
    const prefix = pnl >= 0 ? "+" : "";
    return `${prefix}$${pnl.toFixed(2)}`;
}

/**
 * Format PnL percentage for display
 * @param pnlPercentage - PnL percentage
 * @returns Formatted string with + or - prefix and %
 */
export function formatPnLPercentage(pnlPercentage: number): string {
    const prefix = pnlPercentage >= 0 ? "+" : "";
    return `${prefix}${pnlPercentage.toFixed(2)}%`;
}

/**
 * Get color class for PnL display
 * @param pnl - PnL value
 * @returns Tailwind color class
 */
export function getPnLColorClass(pnl: number): string {
    if (pnl > 0) return "text-primary"; // Neon green
    if (pnl < 0) return "text-destructive"; // Neon pink
    return "text-muted-foreground";
}
