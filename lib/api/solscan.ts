/**
 * Solscan API Integration
 * Get accurate token metadata and account information
 */

import type { TokenMetadata } from "../types";

const SOLSCAN_API_BASE = "https://api.solscan.io";

/**
 * Get token metadata from Solscan
 * @param mintAddress - Token mint address
 * @returns TokenMetadata
 */
export async function getTokenMetadataFromSolscan(
    mintAddress: string
): Promise<TokenMetadata | null> {
    try {
        const response = await fetch(
            `${SOLSCAN_API_BASE}/token/meta?token=${mintAddress}`
        );

        if (!response.ok) {
            throw new Error(`Solscan API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (!data || data.error) {
            return null;
        }

        return {
            mint: mintAddress,
            name: data.name || "Unknown Token",
            symbol: data.symbol || "UNKNOWN",
            logoURI: data.icon,
            decimals: data.decimals || 9,
        };
    } catch (error) {
        console.error(`Error fetching metadata from Solscan for ${mintAddress}:`, error);
        return null;
    }
}

/**
 * Get batch token metadata from Solscan
 * @param mintAddresses - Array of token mint addresses
 * @returns Map of mint to TokenMetadata
 */
export async function getBatchTokenMetadataFromSolscan(
    mintAddresses: string[]
): Promise<Map<string, TokenMetadata>> {
    const metadataMap = new Map<string, TokenMetadata>();

    // Fetch metadata for each token (Solscan doesn't have batch endpoint)
    const promises = mintAddresses.map(async (mint) => {
        const metadata = await getTokenMetadataFromSolscan(mint);
        if (metadata) {
            metadataMap.set(mint, metadata);
        }
    });

    await Promise.all(promises);

    return metadataMap;
}

/**
 * Get token holders count from Solscan
 * @param mintAddress - Token mint address
 * @returns Number of holders
 */
export async function getTokenHoldersFromSolscan(
    mintAddress: string
): Promise<number> {
    try {
        const response = await fetch(
            `${SOLSCAN_API_BASE}/token/holders?token=${mintAddress}&offset=0&limit=1`
        );

        if (!response.ok) {
            return 0;
        }

        const data = await response.json();
        return data.total || 0;
    } catch (error) {
        console.error(`Error fetching holders from Solscan for ${mintAddress}:`, error);
        return 0;
    }
}
