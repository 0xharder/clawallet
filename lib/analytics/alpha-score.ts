/**
 * Alpha Reaction Score Calculator
 * Analyzes wallet's swap history to calculate winrate and rating
 */

import type { AlphaScore, SwapTransaction, SwapOutcome } from "../types";
import { getTokenMarketData } from "../api/birdeye";

// Constants for win conditions
const MIN_MARKETCAP_FOR_WIN = 1_000_000; // $1M marketcap
const MIN_PROFIT_MULTIPLIER = 2; // 2x profit

/**
 * Analyze a single swap transaction to determine if it was a "win"
 * @param swap - Swap transaction
 * @param currentMarketcap - Current marketcap of the token (if still held)
 * @returns SwapOutcome
 */
export async function analyzeSwapOutcome(
    swap: SwapTransaction,
    currentMarketcap?: number
): Promise<SwapOutcome> {
    const tokenMint = swap.type === "buy" ? swap.tokenIn.mint : swap.tokenOut.mint;
    const tokenSymbol = swap.type === "buy" ? swap.tokenIn.symbol : swap.tokenOut.symbol;

    // For buy transactions, analyze the outcome
    if (swap.type === "buy") {
        try {
            // Get current market data
            const marketData = await getTokenMarketData(tokenMint);
            const currentMc = currentMarketcap || marketData.marketcap;
            const entryMc = swap.marketcapAtTime || 0;

            // Calculate profit multiplier
            const profitMultiplier = entryMc > 0 ? currentMc / entryMc : 0;

            // Determine if it's a win
            const reachedMinMc = currentMc >= MIN_MARKETCAP_FOR_WIN;
            const reached2xProfit = profitMultiplier >= MIN_PROFIT_MULTIPLIER;
            const isWin = reachedMinMc || reached2xProfit;

            let winReason: "reached_1m_mc" | "2x_profit" | "still_holding" | undefined;
            if (reachedMinMc) {
                winReason = "reached_1m_mc";
            } else if (reached2xProfit) {
                winReason = "2x_profit";
            } else if (currentMarketcap !== undefined) {
                winReason = "still_holding";
            }

            return {
                signature: swap.signature,
                timestamp: swap.timestamp,
                tokenMint,
                tokenSymbol,
                entryPrice: swap.priceUSD || 0,
                entryMarketcap: entryMc,
                currentPrice: marketData.marketcap > 0 ? marketData.marketcap : undefined,
                currentMarketcap: currentMc,
                peakMarketcap: currentMc, // Simplified - would need historical data for true peak
                isWin,
                winReason,
                pnlPercentage: (profitMultiplier - 1) * 100,
            };
        } catch (error) {
            console.error(`Error analyzing swap ${swap.signature}:`, error);

            // Return conservative outcome on error
            return {
                signature: swap.signature,
                timestamp: swap.timestamp,
                tokenMint,
                tokenSymbol,
                entryPrice: swap.priceUSD || 0,
                entryMarketcap: swap.marketcapAtTime || 0,
                isWin: false,
            };
        }
    }

    // For sell transactions, consider them neutral (already exited)
    return {
        signature: swap.signature,
        timestamp: swap.timestamp,
        tokenMint,
        tokenSymbol,
        entryPrice: swap.priceUSD || 0,
        entryMarketcap: swap.marketcapAtTime || 0,
        isWin: false, // Sells don't count as wins in this analysis
    };
}

/**
 * Calculate Alpha Reaction Score from swap transactions
 * @param swapTransactions - Array of swap transactions (last 50 recommended)
 * @param currentHoldings - Map of currently held token mints to marketcaps
 * @returns Promise<AlphaScore>
 */
export async function calculateAlphaScore(
    swapTransactions: SwapTransaction[],
    currentHoldings?: Map<string, number>
): Promise<AlphaScore> {
    // Limit to last 50 swaps for performance
    const recentSwaps = swapTransactions.slice(0, 50);

    // Filter for buy transactions only
    const buyTransactions = recentSwaps.filter((tx) => tx.type === "buy");

    if (buyTransactions.length === 0) {
        return {
            winrate: 0,
            totalTrades: 0,
            wins: 0,
            losses: 0,
            rating: "Jeet",
            ratingColor: "text-destructive",
            lastAnalyzed: new Date(),
            trades: [],
        };
    }

    // Analyze each buy transaction
    const outcomes: SwapOutcome[] = [];

    for (const swap of buyTransactions) {
        const tokenMint = swap.tokenIn.mint;
        const currentMc = currentHoldings?.get(tokenMint);
        const outcome = await analyzeSwapOutcome(swap, currentMc);
        outcomes.push(outcome);
    }

    // Calculate winrate
    const wins = outcomes.filter((o) => o.isWin).length;
    const losses = outcomes.length - wins;
    const winrate = (wins / outcomes.length) * 100;

    // Determine rating
    const { rating, ratingColor } = getWinrateRating(winrate);

    return {
        winrate,
        totalTrades: outcomes.length,
        wins,
        losses,
        rating,
        ratingColor,
        lastAnalyzed: new Date(),
        trades: outcomes,
    };
}

/**
 * Convert winrate percentage to rating
 * @param winrate - Winrate percentage (0-100)
 * @returns Object with rating and color class
 */
export function getWinrateRating(winrate: number): {
    rating: "Diamond Hands" | "Degen" | "Jeet";
    ratingColor: string;
} {
    if (winrate >= 70) {
        return {
            rating: "Diamond Hands",
            ratingColor: "text-primary", // Neon green
        };
    }

    if (winrate >= 40) {
        return {
            rating: "Degen",
            ratingColor: "text-accent", // Neon blue
        };
    }

    return {
        rating: "Jeet",
        ratingColor: "text-destructive", // Neon pink
    };
}

/**
 * Calculate simplified Alpha Score (without full historical analysis)
 * Uses current PnL as a proxy for wins/losses
 * @param swapTransactions - Array of swap transactions
 * @returns AlphaScore with estimated winrate
 */
export function calculateSimplifiedAlphaScore(
    swapTransactions: SwapTransaction[]
): AlphaScore {
    const buyTransactions = swapTransactions
        .filter((tx) => tx.type === "buy")
        .slice(0, 50);

    if (buyTransactions.length === 0) {
        return {
            winrate: 0,
            totalTrades: 0,
            wins: 0,
            losses: 0,
            rating: "Jeet",
            ratingColor: "text-destructive",
            lastAnalyzed: new Date(),
            trades: [],
        };
    }

    // Simplified: assume 50% winrate as placeholder
    // This should be replaced with actual analysis when API data is available
    const estimatedWinrate = 50;
    const totalTrades = buyTransactions.length;
    const wins = Math.floor(totalTrades * 0.5);
    const losses = totalTrades - wins;

    const { rating, ratingColor } = getWinrateRating(estimatedWinrate);

    return {
        winrate: estimatedWinrate,
        totalTrades,
        wins,
        losses,
        rating,
        ratingColor,
        lastAnalyzed: new Date(),
        trades: [],
    };
}

/**
 * Format winrate for display
 * @param winrate - Winrate percentage
 * @returns Formatted string with %
 */
export function formatWinrate(winrate: number): string {
    return `${winrate.toFixed(1)}%`;
}
