/**
 * Solana Token List Integration
 * Fetch token metadata from Solana Token List (community-maintained registry)
 */

import type { TokenMetadata } from "../types";

// Solana Token List CDN
const TOKEN_LIST_URL = "https://token.jup.ag/strict";

// Cache for token list
let tokenListCache: Map<string, TokenMetadata> | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

/**
 * Fetch and cache the Solana token list
 */
async function fetchTokenList(): Promise<Map<string, TokenMetadata>> {
    // Return cached data if still valid
    if (tokenListCache && Date.now() - cacheTimestamp < CACHE_TTL) {
        return tokenListCache;
    }

    try {
        const response = await fetch(TOKEN_LIST_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch token list: ${response.statusText}`);
        }

        const tokens = await response.json();
        const tokenMap = new Map<string, TokenMetadata>();

        // Build map of mint address to token metadata
        for (const token of tokens) {
            tokenMap.set(token.address, {
                mint: token.address,
                name: token.name,
                symbol: token.symbol,
                logoURI: token.logoURI,
                decimals: token.decimals,
            });
        }

        tokenListCache = tokenMap;
        cacheTimestamp = Date.now();

        return tokenMap;
    } catch (error) {
        console.error("Error fetching token list:", error);
        // Return empty map on error
        return new Map();
    }
}

/**
 * Get token metadata from Solana Token List
 * @param mintAddress - Token mint address
 * @returns TokenMetadata or null if not found
 */
export async function getTokenMetadataFromRegistry(
    mintAddress: string
): Promise<TokenMetadata | null> {
    const tokenList = await fetchTokenList();
    return tokenList.get(mintAddress) || null;
}

/**
 * Get multiple token metadata in batch
 * @param mintAddresses - Array of token mint addresses
 * @returns Map of mint address to TokenMetadata
 */
export async function getBatchTokenMetadata(
    mintAddresses: string[]
): Promise<Map<string, TokenMetadata>> {
    const tokenList = await fetchTokenList();
    const result = new Map<string, TokenMetadata>();

    for (const mint of mintAddresses) {
        const metadata = tokenList.get(mint);
        if (metadata) {
            result.set(mint, metadata);
        }
    }

    return result;
}

/**
 * Check if token exists in registry
 * @param mintAddress - Token mint address
 * @returns boolean
 */
export async function isKnownToken(mintAddress: string): Promise<boolean> {
    const tokenList = await fetchTokenList();
    return tokenList.has(mintAddress);
}
