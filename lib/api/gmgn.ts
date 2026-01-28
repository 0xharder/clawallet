/**
 * GMGN.ai API Integration
 * Comprehensive wallet analysis including holdings, PnL, and token data
 * API Docs: https://docs.gmgn.ai
 */

import type { TokenHolding, AlphaScore } from "../types";

const GMGN_API_BASE = "https://gmgn.ai/defi/quotation/v1";

/**
 * Make a request to GMGN API
 */
async function gmgnRequest<T>(endpoint: string): Promise<T> {
    try {
        const url = `${GMGN_API_BASE}${endpoint}`;

        const response = await fetch(url, {
            headers: {
                "Accept": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error(`GMGN API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (data.code !== 0) {
            throw new Error(`GMGN API error: ${data.msg || 'Unknown error'}`);
        }

        return data.data;
    } catch (error) {
        console.error("GMGN API request failed:", error);
        throw error;
    }
}

/**
 * Get wallet holdings with PnL data from GMGN
 * @param walletAddress - Solana wallet address
 * @returns Array of token holdings with complete data
 */
export async function getWalletHoldingsFromGMGN(
    walletAddress: string
): Promise<TokenHolding[]> {
    try {
        const data = await gmgnRequest<any>(
            `/sol/walletholdings/${walletAddress}`
        );

        if (!data || !data.holdings) {
            return [];
        }

        const holdings: TokenHolding[] = data.holdings.map((holding: any) => {
            const currentPrice = holding.price || 0;
            const balance = holding.amount || 0;
            const valueUSD = balance * currentPrice;

            // Calculate PnL if we have cost basis
            let pnl: number | undefined;
            let pnlPercentage: number | undefined;
            let entryPrice: number | undefined;

            if (holding.cost_basis && holding.cost_basis > 0) {
                const costBasis = holding.cost_basis;
                pnl = valueUSD - costBasis;
                pnlPercentage = ((valueUSD - costBasis) / costBasis) * 100;
                entryPrice = costBasis / balance;
            }

            return {
                mint: holding.address,
                name: holding.name || "Unknown Token",
                symbol: holding.symbol || "UNKNOWN",
                logoURI: holding.logo,
                balance,
                decimals: holding.decimals || 9,
                currentPrice,
                currentMarketcap: holding.market_cap || 0,
                valueUSD,
                pnl,
                pnlPercentage,
                entryPrice,
                entryMarketcap: holding.entry_market_cap,
            };
        });

        return holdings;
    } catch (error) {
        console.error("Error fetching wallet holdings from GMGN:", error);
        return [];
    }
}

/**
 * Get wallet PnL summary from GMGN
 * @param walletAddress - Solana wallet address
 * @returns PnL summary data
 */
export async function getWalletPnLFromGMGN(walletAddress: string): Promise<{
    totalPnL: number;
    totalPnLPercentage: number;
    realizedPnL: number;
    unrealizedPnL: number;
    winRate: number;
    totalTrades: number;
}> {
    try {
        const data = await gmgnRequest<any>(
            `/sol/wallet/pnl/${walletAddress}`
        );

        return {
            totalPnL: data.total_pnl || 0,
            totalPnLPercentage: data.total_pnl_percentage || 0,
            realizedPnL: data.realized_pnl || 0,
            unrealizedPnL: data.unrealized_pnl || 0,
            winRate: data.win_rate || 0,
            totalTrades: data.total_trades || 0,
        };
    } catch (error) {
        console.error("Error fetching wallet PnL from GMGN:", error);
        return {
            totalPnL: 0,
            totalPnLPercentage: 0,
            realizedPnL: 0,
            unrealizedPnL: 0,
            winRate: 0,
            totalTrades: 0,
        };
    }
}

/**
 * Get wallet analysis including alpha score from GMGN
 * @param walletAddress - Solana wallet address
 * @returns Alpha score data
 */
export async function getWalletAnalysisFromGMGN(
    walletAddress: string
): Promise<AlphaScore | null> {
    try {
        const pnlData = await getWalletPnLFromGMGN(walletAddress);

        const winrate = pnlData.winRate;
        let rating: "Diamond Hands" | "Degen" | "Jeet";
        let ratingColor: string;

        if (winrate >= 70) {
            rating = "Diamond Hands";
            ratingColor = "text-primary";
        } else if (winrate >= 40) {
            rating = "Degen";
            ratingColor = "text-accent";
        } else {
            rating = "Jeet";
            ratingColor = "text-destructive";
        }

        const wins = Math.round((pnlData.totalTrades * winrate) / 100);
        const losses = pnlData.totalTrades - wins;

        return {
            winrate,
            totalTrades: pnlData.totalTrades,
            wins,
            losses,
            rating,
            ratingColor,
            lastAnalyzed: new Date(),
            trades: [], // GMGN doesn't provide individual trade details in this endpoint
        };
    } catch (error) {
        console.error("Error fetching wallet analysis from GMGN:", error);
        return null;
    }
}

/**
 * Get token price from GMGN
 * @param tokenAddress - Token mint address
 * @returns Token price in USD
 */
export async function getTokenPriceFromGMGN(tokenAddress: string): Promise<number> {
    try {
        const data = await gmgnRequest<any>(
            `/sol/token/${tokenAddress}/price`
        );

        return data.price || 0;
    } catch (error) {
        console.error(`Error fetching token price from GMGN for ${tokenAddress}:`, error);
        return 0;
    }
}

/**
 * Check if GMGN API is available
 */
export async function isGMGNAvailable(): Promise<boolean> {
    try {
        await fetch(`${GMGN_API_BASE}/sol/token/So11111111111111111111111111111111111111112/price`);
        return true;
    } catch {
        return false;
    }
}
