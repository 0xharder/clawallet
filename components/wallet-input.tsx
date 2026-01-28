"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isValidSolanaAddress } from "@/lib/solana/connection";

interface WalletInputProps {
    onSearch: (address: string) => void;
    isLoading?: boolean;
}

export function WalletInput({ onSearch, isLoading = false }: WalletInputProps) {
    const [address, setAddress] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate address
        if (!address.trim()) {
            setError("Please enter a wallet address");
            return;
        }

        if (!isValidSolanaAddress(address.trim())) {
            setError("Invalid Solana address");
            return;
        }

        // Clear error and trigger search
        setError("");
        onSearch(address.trim());
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAddress(e.target.value);
        if (error) setError(""); // Clear error on input change
    };

    return (
        <div className="w-full max-w-3xl mx-auto">
            <form onSubmit={handleSubmit} className="relative">
                <div className="glass-strong rounded-xl p-6 border-gradient">
                    <label htmlFor="wallet-address" className="block text-sm font-medium mb-3 text-muted-foreground">
                        Enter Solana Wallet Address
                    </label>

                    <div className="flex gap-3">
                        <div className="flex-1">
                            <Input
                                id="wallet-address"
                                type="text"
                                value={address}
                                onChange={handleChange}
                                placeholder="e.g., 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU"
                                className="font-mono text-sm h-12 bg-background/50 border-border/50 focus:border-primary focus:ring-primary"
                                disabled={isLoading}
                            />
                            {error && (
                                <p className="text-destructive text-xs mt-2 animate-in fade-in slide-in-from-top-1">
                                    {error}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="h-12 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    <span>Analyzing...</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Search className="w-4 h-4" />
                                    <span>Analyze</span>
                                </div>
                            )}
                        </Button>
                    </div>

                    <p className="text-xs text-muted-foreground mt-3">
                        Enter any Solana wallet address to view detailed analytics, PnL tracking, and Alpha Reaction Score.
                    </p>
                </div>
            </form>
        </div>
    );
}
