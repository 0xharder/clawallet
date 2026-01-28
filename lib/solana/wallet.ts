/**
 * Solana Wallet Utilities
 * Functions for fetching wallet balances and token accounts
 */

import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { connection, toPublicKey } from "./connection";
import type { WalletBalance, TokenAccount } from "../types";

/**
 * Get native SOL balance for a wallet
 * @param address - Wallet address
 * @returns Promise<number> SOL balance
 */
export async function getWalletBalance(address: string): Promise<number> {
    try {
        const publicKey = toPublicKey(address);
        const balance = await connection.getBalance(publicKey);
        return balance / LAMPORTS_PER_SOL;
    } catch (error) {
        console.error("Error fetching wallet balance:", error);
        throw new Error("Failed to fetch wallet balance");
    }
}

/**
 * Get all SPL token accounts for a wallet
 * @param address - Wallet address
 * @returns Promise<TokenAccount[]> Array of token accounts
 */
export async function getTokenAccounts(address: string): Promise<TokenAccount[]> {
    try {
        const publicKey = toPublicKey(address);

        const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
            publicKey,
            { programId: TOKEN_PROGRAM_ID }
        );

        return tokenAccounts.value
            .map((accountInfo) => {
                const parsedInfo = accountInfo.account.data.parsed.info;
                const tokenAmount = parsedInfo.tokenAmount;

                // Filter out accounts with zero balance
                if (tokenAmount.uiAmount === 0) {
                    return null;
                }

                return {
                    mint: parsedInfo.mint,
                    address: accountInfo.pubkey.toString(),
                    balance: parseInt(tokenAmount.amount),
                    decimals: tokenAmount.decimals,
                    uiAmount: tokenAmount.uiAmount,
                } as TokenAccount;
            })
            .filter((account): account is TokenAccount => account !== null);
    } catch (error) {
        console.error("Error fetching token accounts:", error);
        throw new Error("Failed to fetch token accounts");
    }
}

/**
 * Calculate total net worth for a wallet
 * Note: This requires token prices from Birdeye API
 * @param address - Wallet address
 * @param tokenPrices - Map of token mint to USD price
 * @param solPriceUSD - Current SOL price in USD
 * @returns Promise<WalletBalance> Complete wallet balance info
 */
export async function calculateNetWorth(
    address: string,
    tokenPrices: Map<string, number>,
    solPriceUSD: number
): Promise<WalletBalance> {
    try {
        // Get SOL balance
        const solBalance = await getWalletBalance(address);
        const solBalanceUSD = solBalance * solPriceUSD;

        // Get token accounts
        const tokenAccounts = await getTokenAccounts(address);

        // Calculate total value of all tokens
        let totalTokenValueUSD = 0;
        for (const token of tokenAccounts) {
            const price = tokenPrices.get(token.mint) || 0;
            totalTokenValueUSD += token.uiAmount * price;
        }

        // Calculate total net worth
        const totalNetWorthUSD = solBalanceUSD + totalTokenValueUSD;
        const totalNetWorth = totalNetWorthUSD / solPriceUSD; // Convert back to SOL

        return {
            address,
            solBalance,
            solBalanceUSD,
            totalNetWorth,
            totalNetWorthUSD,
            lastUpdated: new Date(),
        };
    } catch (error) {
        console.error("Error calculating net worth:", error);
        throw new Error("Failed to calculate net worth");
    }
}

/**
 * Get wallet info with basic balance (without token prices)
 * @param address - Wallet address
 * @returns Promise<WalletBalance> Basic wallet balance info
 */
export async function getBasicWalletInfo(address: string): Promise<WalletBalance> {
    try {
        const solBalance = await getWalletBalance(address);

        return {
            address,
            solBalance,
            solBalanceUSD: 0, // Will be updated when price is fetched
            totalNetWorth: solBalance,
            totalNetWorthUSD: 0, // Will be updated when prices are fetched
            lastUpdated: new Date(),
        };
    } catch (error) {
        console.error("Error fetching basic wallet info:", error);
        throw new Error("Failed to fetch wallet info");
    }
}

/**
 * Truncate wallet address for display
 * @param address - Full wallet address
 * @param chars - Number of characters to show on each side (default: 4)
 * @returns Truncated address string
 */
export function truncateAddress(address: string, chars: number = 4): string {
    if (!address) {
        return "";
    }
    if (address.length <= chars * 2 + 3) {
        return address;
    }
    return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

/**
 * Format SOL amount for display
 * @param amount - SOL amount
 * @param decimals - Number of decimal places (default: 4)
 * @returns Formatted string
 */
export function formatSOL(amount: number, decimals: number = 4): string {
    if (amount === null || amount === undefined) {
        return "0.0000";
    }
    return amount.toFixed(decimals);
}

/**
 * Format USD amount for display
 * @param amount - USD amount
 * @returns Formatted string with $ and commas
 */
export function formatUSD(amount: number): string {
    if (amount === null || amount === undefined) {
        return "$0.00";
    }
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

/**
 * Format large numbers (marketcap, volume) with K, M, B suffixes
 * @param num - Number to format
 * @returns Formatted string
 */
export function formatLargeNumber(num: number): string {
    if (num === null || num === undefined) {
        return "$0.00";
    }
    if (num >= 1_000_000_000) {
        return `$${(num / 1_000_000_000).toFixed(2)}B`;
    }
    if (num >= 1_000_000) {
        return `$${(num / 1_000_000).toFixed(2)}M`;
    }
    if (num >= 1_000) {
        return `$${(num / 1_000).toFixed(2)}K`;
    }
    return `$${num.toFixed(2)}`;
}
