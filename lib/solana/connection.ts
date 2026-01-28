/**
 * Solana Connection Configuration
 * Initializes connection to Solana blockchain via Helius RPC
 */

import { Connection, ConnectionConfig, PublicKey } from "@solana/web3.js";

// Helius RPC endpoint from environment variables
// Fallback to public RPC if no API key is provided
const HELIUS_API_KEY = process.env.NEXT_PUBLIC_HELIUS_API_KEY;
const hasValidHeliusKey = HELIUS_API_KEY && HELIUS_API_KEY !== "your_helius_api_key_here";

const HELIUS_RPC_URL = hasValidHeliusKey
    ? process.env.NEXT_PUBLIC_SOLANA_RPC_URL || `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`
    : "https://api.mainnet-beta.solana.com"; // Public RPC fallback

// Connection configuration for optimal performance
const connectionConfig: ConnectionConfig = {
    commitment: "confirmed",
    confirmTransactionInitialTimeout: 60000,
};

/**
 * Singleton Solana connection instance
 * Uses Helius RPC for enhanced transaction parsing and reliability
 * Falls back to public RPC if no API key is provided
 */
export const connection = new Connection(HELIUS_RPC_URL, connectionConfig);

/**
 * Validate if a string is a valid Solana address
 * @param address - Address string to validate
 * @returns boolean indicating if address is valid
 */
export function isValidSolanaAddress(address: string): boolean {
    try {
        const publicKey = new PublicKey(address);
        return PublicKey.isOnCurve(publicKey.toBuffer());
    } catch {
        return false;
    }
}

/**
 * Convert string address to PublicKey
 * @param address - Solana address as string
 * @returns PublicKey instance
 * @throws Error if address is invalid
 */
export function toPublicKey(address: string): PublicKey {
    if (!isValidSolanaAddress(address)) {
        throw new Error(`Invalid Solana address: ${address}`);
    }
    return new PublicKey(address);
}

/**
 * Check connection health
 * @returns Promise<boolean> indicating if connection is healthy
 */
export async function checkConnectionHealth(): Promise<boolean> {
    try {
        const version = await connection.getVersion();
        return !!version;
    } catch (error) {
        console.error("Connection health check failed:", error);
        return false;
    }
}

/**
 * Get current slot
 * @returns Promise<number> current slot number
 */
export async function getCurrentSlot(): Promise<number> {
    return await connection.getSlot();
}

/**
 * Get recent blockhash
 * @returns Promise with recent blockhash info
 */
export async function getRecentBlockhash() {
    return await connection.getLatestBlockhash();
}
