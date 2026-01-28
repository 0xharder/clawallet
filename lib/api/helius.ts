/**
 * Helius API Integration
 * Enhanced Solana RPC with transaction parsing and history
 */

import type {
    HeliusTransactionResponse,
    SwapTransaction,
    ParsedTransaction,
} from "../types";

const HELIUS_API_KEY = process.env.NEXT_PUBLIC_HELIUS_API_KEY;
const HELIUS_API_BASE = "https://api.helius.xyz/v0";

/**
 * Fetch transaction history for a wallet using Helius Enhanced Transactions API
 * @param address - Wallet address
 * @param limit - Number of transactions to fetch (default: 100)
 * @returns Promise<HeliusTransactionResponse[]>
 */
export async function fetchTransactionHistory(
    address: string,
    limit: number = 100
): Promise<HeliusTransactionResponse[]> {
    try {
        const url = `${HELIUS_API_BASE}/addresses/${address}/transactions?api-key=${HELIUS_API_KEY}&limit=${limit}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Helius API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data as HeliusTransactionResponse[];
    } catch (error) {
        console.error("Error fetching transaction history:", error);
        throw new Error("Failed to fetch transaction history from Helius");
    }
}

/**
 * Parse Helius transactions to extract swap/trade transactions
 * @param transactions - Raw Helius transaction responses
 * @param walletAddress - Wallet address to analyze
 * @returns SwapTransaction[] Array of parsed swap transactions
 */
export function parseSwapTransactions(
    transactions: HeliusTransactionResponse[],
    walletAddress: string
): SwapTransaction[] {
    const swaps: SwapTransaction[] = [];

    for (const tx of transactions) {
        // Look for swap-related transaction types
        const isSwap =
            tx.type === "SWAP" ||
            tx.type === "JUPITER_SWAP" ||
            tx.type === "RAYDIUM_SWAP" ||
            tx.description?.toLowerCase().includes("swap");

        if (!isSwap || !tx.tokenTransfers || tx.tokenTransfers.length < 2) {
            continue;
        }

        try {
            // Find token transfers involving the wallet
            const transfers = tx.tokenTransfers.filter(
                (transfer) =>
                    transfer.fromUserAccount === walletAddress ||
                    transfer.toUserAccount === walletAddress
            );

            if (transfers.length < 2) continue;

            // Identify token in (received) and token out (sent)
            const tokenIn = transfers.find((t) => t.toUserAccount === walletAddress);
            const tokenOut = transfers.find((t) => t.fromUserAccount === walletAddress);

            if (!tokenIn || !tokenOut) continue;

            // Determine if this is a buy or sell
            // If we're receiving a non-SOL token, it's likely a buy
            const type: "buy" | "sell" = tokenOut.mint === "So11111111111111111111111111111111111111112"
                ? "buy"
                : "sell";

            swaps.push({
                signature: tx.signature,
                timestamp: tx.timestamp,
                blockTime: new Date(tx.timestamp * 1000),
                type,
                tokenIn: {
                    mint: tokenIn.mint,
                    symbol: "UNKNOWN", // Will be enriched with metadata
                    amount: tokenIn.tokenAmount,
                    uiAmount: tokenIn.tokenAmount, // Will be adjusted with decimals
                },
                tokenOut: {
                    mint: tokenOut.mint,
                    symbol: "UNKNOWN",
                    amount: tokenOut.tokenAmount,
                    uiAmount: tokenOut.tokenAmount,
                },
                success: true,
            });
        } catch (error) {
            console.error(`Error parsing swap transaction ${tx.signature}:`, error);
        }
    }

    return swaps;
}

/**
 * Get swap transactions for a wallet (convenience function)
 * @param address - Wallet address
 * @param limit - Number of transactions to analyze (default: 100)
 * @returns Promise<SwapTransaction[]>
 */
export async function getSwapTransactions(
    address: string,
    limit: number = 100
): Promise<SwapTransaction[]> {
    try {
        const transactions = await fetchTransactionHistory(address, limit);
        return parseSwapTransactions(transactions, address);
    } catch (error) {
        console.error("Error getting swap transactions:", error);
        throw new Error("Failed to get swap transactions");
    }
}

/**
 * Parse Helius transactions to a simplified format
 * @param transactions - Raw Helius transaction responses
 * @returns ParsedTransaction[]
 */
export function parseTransactions(
    transactions: HeliusTransactionResponse[]
): ParsedTransaction[] {
    return transactions.map((tx) => ({
        signature: tx.signature,
        timestamp: tx.timestamp,
        blockTime: new Date(tx.timestamp * 1000),
        type: tx.type,
        description: tx.description,
        fee: tx.fee,
        feePayer: tx.feePayer,
        source: tx.source,
        events: tx.events?.map((event) => ({
            type: event.type,
            source: event.source,
            amount: event.amount,
            mint: event.mint,
        })),
    }));
}

/**
 * Fetch transaction signatures for a wallet (lightweight)
 * @param address - Wallet address
 * @param limit - Number of signatures to fetch
 * @returns Promise<string[]> Array of transaction signatures
 */
export async function fetchTransactionSignatures(
    address: string,
    limit: number = 50
): Promise<string[]> {
    try {
        const url = `${HELIUS_API_BASE}/addresses/${address}/transactions?api-key=${HELIUS_API_KEY}&limit=${limit}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Helius API error: ${response.status}`);
        }

        const data = await response.json();
        return data.map((tx: HeliusTransactionResponse) => tx.signature);
    } catch (error) {
        console.error("Error fetching transaction signatures:", error);
        return [];
    }
}

/**
 * Check if Helius API is configured
 * @returns boolean
 */
export function isHeliusConfigured(): boolean {
    return !!HELIUS_API_KEY && HELIUS_API_KEY !== "your_helius_api_key_here";
}
