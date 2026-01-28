/**
 * Birdeye API Integration
 * Token metadata, pricing, and market data
 */

import type {
    TokenMetadata,
    TokenPrice,
    TokenMarketData,
    BirdeyeTokenResponse,
    BirdeyePriceResponse,
    BirdeyeMarketDataResponse,
    BirdeyeMultiPriceResponse,
} from "../types";

const BIRDEYE_API_KEY = process.env.NEXT_PUBLIC_BIRDEYE_API_KEY;
const BIRDEYE_API_BASE = "https://public-api.birdeye.so";

// Cache for token metadata and prices (5 minute TTL)
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const metadataCache = new Map<string, { data: TokenMetadata; timestamp: number }>();
const priceCache = new Map<string, { data: TokenPrice; timestamp: number }>();

/**
 * Make a request to Birdeye API
 * @param endpoint - API endpoint
 * @returns Promise<any>
 */
async function birdeyeRequest<T>(endpoint: string): Promise<T> {
    try {
        const url = `${BIRDEYE_API_BASE}${endpoint}`;

        const response = await fetch(url, {
            headers: {
                "X-API-KEY": BIRDEYE_API_KEY || "",
                "Accept": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error(`Birdeye API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error("Birdeye API returned unsuccessful response");
        }

        return data;
    } catch (error) {
        console.error("Birdeye API request failed:", error);
        throw error;
    }
}

/**
 * Get token metadata (name, symbol, logo)
 * @param mintAddress - Token mint address
 * @returns Promise<TokenMetadata>
 */
export async function getTokenMetadata(mintAddress: string): Promise<TokenMetadata> {
    // Check cache first
    const cached = metadataCache.get(mintAddress);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    try {
        const response = await birdeyeRequest<BirdeyeTokenResponse>(
            `/defi/token_overview?address=${mintAddress}`
        );

        const metadata: TokenMetadata = {
            mint: mintAddress,
            name: response.data.name,
            symbol: response.data.symbol,
            logoURI: response.data.logoURI,
            decimals: response.data.decimals,
            extensions: response.data.extensions,
        };

        // Cache the result
        metadataCache.set(mintAddress, { data: metadata, timestamp: Date.now() });

        return metadata;
    } catch (error) {
        console.error(`Error fetching metadata for ${mintAddress}:`, error);

        // Return minimal metadata on error
        return {
            mint: mintAddress,
            name: "Unknown Token",
            symbol: "UNKNOWN",
            decimals: 9,
        };
    }
}

/**
 * Get current token price
 * @param mintAddress - Token mint address
 * @returns Promise<TokenPrice>
 */
export async function getTokenPrice(mintAddress: string): Promise<TokenPrice> {
    // Check cache first
    const cached = priceCache.get(mintAddress);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    try {
        const response = await birdeyeRequest<BirdeyePriceResponse>(
            `/defi/price?address=${mintAddress}`
        );

        const price: TokenPrice = {
            mint: mintAddress,
            price: response.data.value,
            priceChange24h: response.data.priceChange24h,
            lastUpdated: new Date(response.data.updateUnixTime * 1000),
        };

        // Cache the result
        priceCache.set(mintAddress, { data: price, timestamp: Date.now() });

        return price;
    } catch (error) {
        console.error(`Error fetching price for ${mintAddress}:`, error);

        return {
            mint: mintAddress,
            price: 0,
            lastUpdated: new Date(),
        };
    }
}

/**
 * Get token market data (marketcap, volume, etc.)
 * @param mintAddress - Token mint address
 * @returns Promise<TokenMarketData>
 */
export async function getTokenMarketData(mintAddress: string): Promise<TokenMarketData> {
    try {
        const response = await birdeyeRequest<BirdeyeMarketDataResponse>(
            `/defi/token_market_data?address=${mintAddress}`
        );

        return {
            mint: mintAddress,
            marketcap: response.data.mc,
            volume24h: response.data.v24h,
            priceChange24h: response.data.priceChange24h,
            liquidity: response.data.liquidity,
            holders: response.data.holder,
            lastUpdated: new Date(response.data.updateUnixTime * 1000),
        };
    } catch (error) {
        console.error(`Error fetching market data for ${mintAddress}:`, error);

        return {
            mint: mintAddress,
            marketcap: 0,
            volume24h: 0,
            priceChange24h: 0,
            lastUpdated: new Date(),
        };
    }
}

/**
 * Get multiple token prices in a single request (batch)
 * @param mintAddresses - Array of token mint addresses
 * @returns Promise<Map<string, number>> Map of mint address to price
 */
export async function getMultipleTokenPrices(
    mintAddresses: string[]
): Promise<Map<string, number>> {
    try {
        // Birdeye multi-price endpoint accepts comma-separated addresses
        const addressList = mintAddresses.join(",");

        const response = await birdeyeRequest<BirdeyeMultiPriceResponse>(
            `/defi/multi_price?list_address=${addressList}`
        );

        const priceMap = new Map<string, number>();

        for (const [mint, priceData] of Object.entries(response.data)) {
            priceMap.set(mint, priceData.value);

            // Cache individual prices
            priceCache.set(mint, {
                data: {
                    mint,
                    price: priceData.value,
                    lastUpdated: new Date(priceData.updateUnixTime * 1000),
                },
                timestamp: Date.now(),
            });
        }

        return priceMap;
    } catch (error) {
        console.error("Error fetching multiple token prices:", error);
        return new Map();
    }
}

/**
 * Get SOL price in USD
 * @returns Promise<number> SOL price in USD
 */
export async function getSOLPrice(): Promise<number> {
    const SOL_MINT = "So11111111111111111111111111111111111111112";

    try {
        const price = await getTokenPrice(SOL_MINT);
        return price.price;
    } catch (error) {
        console.error("Error fetching SOL price:", error);
        return 0;
    }
}

/**
 * Enrich token metadata with price and market data
 * @param mintAddress - Token mint address
 * @returns Promise with combined metadata, price, and market data
 */
export async function getFullTokenData(mintAddress: string) {
    try {
        const [metadata, price, marketData] = await Promise.all([
            getTokenMetadata(mintAddress),
            getTokenPrice(mintAddress),
            getTokenMarketData(mintAddress),
        ]);

        return {
            ...metadata,
            price: price.price,
            priceChange24h: price.priceChange24h,
            marketcap: marketData.marketcap,
            volume24h: marketData.volume24h,
            liquidity: marketData.liquidity,
            holders: marketData.holders,
        };
    } catch (error) {
        console.error(`Error fetching full token data for ${mintAddress}:`, error);
        throw error;
    }
}

/**
 * Clear price and metadata caches
 */
export function clearCache(): void {
    metadataCache.clear();
    priceCache.clear();
}

/**
 * Check if Birdeye API is configured
 * @returns boolean
 */
export function isBirdeyeConfigured(): boolean {
    return !!BIRDEYE_API_KEY && BIRDEYE_API_KEY !== "your_birdeye_api_key_here";
}
