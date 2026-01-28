/**
 * Helius Enhanced API Integration
 * Get token metadata using Helius DAS API (Digital Asset Standard)
 */

import type { TokenMetadata } from "../types";

const HELIUS_API_KEY = process.env.NEXT_PUBLIC_HELIUS_API_KEY;
const HELIUS_RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
    `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

/**
 * Get token metadata using Helius DAS API
 * This is more reliable than other sources
 */
export async function getTokenMetadataFromHelius(
    mintAddress: string
): Promise<TokenMetadata | null> {
    try {
        const response = await fetch(HELIUS_RPC_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                jsonrpc: "2.0",
                id: "metadata-request",
                method: "getAsset",
                params: {
                    id: mintAddress,
                },
            }),
        });

        if (!response.ok) {
            throw new Error(`Helius API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.error || !data.result) {
            return null;
        }

        const asset = data.result;
        const content = asset.content;
        const metadata = content?.metadata;

        return {
            mint: mintAddress,
            name: metadata?.name || content?.json_uri?.name || "Unknown Token",
            symbol: metadata?.symbol || "UNKNOWN",
            logoURI: content?.links?.image || content?.files?.[0]?.uri,
            decimals: asset.token_info?.decimals || 9,
        };
    } catch (error) {
        console.error(`Error fetching metadata from Helius for ${mintAddress}:`, error);
        return null;
    }
}

/**
 * Get batch token metadata using Helius
 */
export async function getBatchTokenMetadataFromHelius(
    mintAddresses: string[]
): Promise<Map<string, TokenMetadata>> {
    const metadataMap = new Map<string, TokenMetadata>();

    // Helius DAS supports batch requests
    try {
        const response = await fetch(HELIUS_RPC_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                jsonrpc: "2.0",
                id: "batch-metadata-request",
                method: "getAssetBatch",
                params: {
                    ids: mintAddresses,
                },
            }),
        });

        if (!response.ok) {
            throw new Error(`Helius batch API error: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.error || !data.result) {
            return metadataMap;
        }

        for (const asset of data.result) {
            if (!asset) continue;

            const content = asset.content;
            const metadata = content?.metadata;

            metadataMap.set(asset.id, {
                mint: asset.id,
                name: metadata?.name || content?.json_uri?.name || "Unknown Token",
                symbol: metadata?.symbol || "UNKNOWN",
                logoURI: content?.links?.image || content?.files?.[0]?.uri,
                decimals: asset.token_info?.decimals || 9,
            });
        }
    } catch (error) {
        console.error("Error fetching batch metadata from Helius:", error);
    }

    return metadataMap;
}
