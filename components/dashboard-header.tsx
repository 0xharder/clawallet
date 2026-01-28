"use client";

import { motion } from "framer-motion";
import { Copy, Wallet, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { truncateAddress, formatSOL, formatUSD } from "@/lib/solana/wallet";
import { copyToClipboard } from "@/lib/utils";
import { useState } from "react";
import type { WalletBalance } from "@/lib/types";

interface DashboardHeaderProps {
    walletBalance: WalletBalance;
}

export function DashboardHeader({ walletBalance }: DashboardHeaderProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const success = await copyToClipboard(walletBalance.address);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-strong rounded-2xl p-8 border-gradient"
        >
            {/* Wallet Address */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Wallet className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground mb-1">Wallet Address</p>
                        <div className="flex items-center gap-2">
                            <code className="font-mono text-sm text-foreground">
                                {truncateAddress(walletBalance.address, 6)}
                            </code>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleCopy}
                                className="h-6 w-6 p-0 hover:bg-primary/10"
                            >
                                <Copy className={`w-3 h-3 ${copied ? "text-primary" : "text-muted-foreground"}`} />
                            </Button>
                            {copied && (
                                <motion.span
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-xs text-primary"
                                >
                                    Copied!
                                </motion.span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Balance Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* SOL Balance */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="space-y-2"
                >
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <p className="text-sm text-muted-foreground">SOL Balance</p>
                    </div>
                    <div className="space-y-1">
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-3xl font-bold font-mono text-primary"
                        >
                            {formatSOL(walletBalance.solBalance)} SOL
                        </motion.p>
                        <p className="text-sm text-muted-foreground">
                            ≈ {formatUSD(walletBalance.solBalanceUSD)}
                        </p>
                    </div>
                </motion.div>

                {/* Total Net Worth */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="space-y-2"
                >
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-accent" />
                        <p className="text-sm text-muted-foreground">Total Net Worth</p>
                    </div>
                    <div className="space-y-1">
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="text-3xl font-bold font-mono text-accent"
                        >
                            {formatSOL(walletBalance.totalNetWorth)} SOL
                        </motion.p>
                        <p className="text-sm text-muted-foreground">
                            ≈ {formatUSD(walletBalance.totalNetWorthUSD)}
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Last Updated */}
            <div className="mt-6 pt-4 border-t border-border/30">
                <p className="text-xs text-muted-foreground text-center">
                    Last updated: {new Date(walletBalance.lastUpdated).toLocaleString()}
                </p>
            </div>
        </motion.div>
    );
}
