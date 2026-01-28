/**
 * DexScreener API Integration
 * Get token prices, market data, and trading information
 */

import type { TokenPrice, TokenMarketData } from "../types";

const DEXSCREENER_API_BASE = "https://api.dexscreener.com/latest/dex";

/**
 * Get token data from DexScreener
 * @param mintAddress - Token mint address
 * @returns Token price and market data
 */
export async function getTokenDataFromDexScreener(mintAddress: string): Promise<{
    price: number;
    marketCap: number;
    volume24h: number;
    priceChange24h: number;
    liquidity: number;
} | null> {
    try {
        const response = await fetch(
            `${DEXSCREENER_API_BASE}/tokens/${mintAddress}`
        );

        if (!response.ok) {
            throw new Error(`DexScreener API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.pairs || data.pairs.length === 0) {
            return null;
        }

        // Get the pair with highest liquidity
        const mainPair = data.pairs.reduce((prev: any, current: any) => {
            return (current.liquidity?.usd || 0) > (prev.liquidity?.usd || 0) ? current : prev;
        });

        return {
            price: parseFloat(mainPair.priceUsd) || 0,
            marketCap: mainPair.marketCap || 0,
            volume24h: mainPair.volume?.h24 || 0,
            priceChange24h: mainPair.priceChange?.h24 || 0,
            liquidity: mainPair.liquidity?.usd || 0,
        };
    } catch (error) {
        console.error(`Error fetching data from DexScreener for ${mintAddress}:`, error);
        return null;
    }
}

/**
 * Get multiple token prices from DexScreener
 * @param mintAddresses - Array of token mint addresses
 * @returns Map of mint to price
 */
export async function getBatchTokenPricesFromDexScreener(
    mintAddresses: string[]
): Promise<Map<string, number>> {
    const priceMap = new Map<string, number>();

    // DexScreener allows batch requests with comma-separated addresses
    try {
        const addressList = mintAddresses.join(',');
        const response = await fetch(
            `${DEXSCREENER_API_BASE}/tokens/${addressList}`
        );

        if (!response.ok) {
            throw new Error(`DexScreener API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.pairs) {
            // Group pairs by token address
            const pairsByToken = new Map<string, any[]>();

            for (const pair of data.pairs) {
                const baseToken = pair.baseToken?.address;
                if (baseToken && mintAddresses.includes(baseToken)) {
                    if (!pairsByToken.has(baseToken)) {
                        pairsByToken.set(baseToken, []);
                    }
                    pairsByToken.get(baseToken)!.push(pair);
                }
            }

            // Get price from pair with highest liquidity for each token
            for (const [tokenAddress, pairs] of pairsByToken.entries()) {
                const mainPair = pairs.reduce((prev, current) => {
                    return (current.liquidity?.usd || 0) > (prev.liquidity?.usd || 0) ? current : prev;
                });

                priceMap.set(tokenAddress, parseFloat(mainPair.priceUsd) || 0);
            }
        }
    } catch (error) {
        console.error("Error fetching batch prices from DexScreener:", error);
    }

    return priceMap;
}
