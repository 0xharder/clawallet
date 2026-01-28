"use client";

import { motion } from "framer-motion";
import { ArrowUpDown, ExternalLink, Copy, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TokenHolding } from "@/lib/types";
import { formatLargeNumber } from "@/lib/solana/wallet";
import { formatPnLPercentage, getPnLColorClass } from "@/lib/analytics/pnl";

interface HoldingsTableProps {
    holdings: TokenHolding[];
}

type SortField = "name" | "balance" | "value" | "pnl" | "marketcap";
type SortDirection = "asc" | "desc";

export function HoldingsTable({ holdings }: HoldingsTableProps) {
    const [sortField, setSortField] = useState<SortField>("value");
    const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("desc");
        }
    };

    const sortedHoldings = [...holdings].sort((a, b) => {
        let aValue: number | string = 0;
        let bValue: number | string = 0;

        switch (sortField) {
            case "name":
                aValue = a.symbol;
                bValue = b.symbol;
                break;
            case "balance":
                aValue = a.balance;
                bValue = b.balance;
                break;
            case "value":
                aValue = a.valueUSD;
                bValue = b.valueUSD;
                break;
            case "pnl":
                aValue = a.pnlPercentage || 0;
                bValue = b.pnlPercentage || 0;
                break;
            case "marketcap":
                aValue = a.currentMarketcap;
                bValue = b.currentMarketcap;
                break;
        }

        if (typeof aValue === "string" && typeof bValue === "string") {
            return sortDirection === "asc"
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
        }

        return sortDirection === "asc"
            ? (aValue as number) - (bValue as number)
            : (bValue as number) - (aValue as number);
    });

    const SortButton = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
        <button
            onClick={() => handleSort(field)}
            className="flex items-center gap-1 hover:text-primary transition-colors"
        >
            {children}
            <ArrowUpDown className="w-3 h-3" />
        </button>
    );

    if (holdings.length === 0) {
        return (
            <Card className="glass-strong border-gradient">
                <CardContent className="py-12">
                    <p className="text-center text-muted-foreground">
                        No token holdings found for this wallet.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <Card className="glass-strong border-gradient">
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Token Holdings & PnL</span>
                        <Badge variant="outline" className="font-mono">
                            {holdings.length} tokens
                        </Badge>
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <div className="rounded-lg border border-border/30 overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent border-border/30">
                                    <TableHead className="text-muted-foreground">
                                        <SortButton field="name">Token</SortButton>
                                    </TableHead>
                                    <TableHead className="text-muted-foreground text-right">
                                        <SortButton field="balance">Balance</SortButton>
                                    </TableHead>
                                    <TableHead className="text-muted-foreground text-right">
                                        Entry MC
                                    </TableHead>
                                    <TableHead className="text-muted-foreground text-right">
                                        <SortButton field="marketcap">Current MC</SortButton>
                                    </TableHead>
                                    <TableHead className="text-muted-foreground text-right">
                                        <SortButton field="value">Value (USD)</SortButton>
                                    </TableHead>
                                    <TableHead className="text-muted-foreground text-right">
                                        Value (SOL)
                                    </TableHead>
                                    <TableHead className="text-muted-foreground text-right">
                                        <SortButton field="pnl">PnL</SortButton>
                                    </TableHead>
                                    <TableHead className="w-10"></TableHead>
                                    <TableHead className="w-24 text-center">Trade</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {sortedHoldings.map((holding, index) => (
                                    <motion.tr
                                        key={holding.mint}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.05 }}
                                        className="border-border/30 hover:bg-primary/5 transition-colors"
                                    >
                                        {/* Token Name */}
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {holding.logoURI ? (
                                                    <img
                                                        src={holding.logoURI}
                                                        alt={holding.symbol}
                                                        className="w-8 h-8 rounded-full"
                                                    />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                        <span className="text-xs font-bold text-primary">
                                                            {holding.symbol.slice(0, 2)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-semibold">{holding.symbol}</p>
                                                        <button
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(holding.mint);
                                                                // Simple toast notification
                                                                const toast = document.createElement('div');
                                                                toast.textContent = 'Address copied!';
                                                                toast.className = 'fixed bottom-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2';
                                                                document.body.appendChild(toast);
                                                                setTimeout(() => {
                                                                    toast.classList.add('animate-out', 'fade-out', 'slide-out-to-bottom-2');
                                                                    setTimeout(() => toast.remove(), 300);
                                                                }, 2000);
                                                            }}
                                                            className="text-muted-foreground hover:text-primary transition-colors"
                                                            title="Copy token address"
                                                        >
                                                            <Copy className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">{holding.name}</p>
                                                </div>
                                            </div>
                                        </TableCell>

                                        {/* Balance */}
                                        <TableCell className="text-right font-mono">
                                            {holding.balance.toLocaleString(undefined, {
                                                maximumFractionDigits: 2,
                                            })}
                                        </TableCell>

                                        {/* Entry Marketcap */}
                                        <TableCell className="text-right font-mono text-sm text-muted-foreground">
                                            {holding.entryMarketcap
                                                ? formatLargeNumber(holding.entryMarketcap)
                                                : "—"}
                                        </TableCell>

                                        {/* Current Marketcap */}
                                        <TableCell className="text-right font-mono">
                                            {formatLargeNumber(holding.currentMarketcap)}
                                        </TableCell>

                                        {/* Value USD */}
                                        <TableCell className="text-right font-mono font-semibold">
                                            ${holding.valueUSD.toLocaleString(undefined, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </TableCell>

                                        {/* Value SOL */}
                                        <TableCell className="text-right font-mono text-accent">
                                            {holding.valueSOL.toLocaleString(undefined, {
                                                minimumFractionDigits: 4,
                                                maximumFractionDigits: 4,
                                            })} SOL
                                        </TableCell>

                                        {/* PnL */}
                                        <TableCell className="text-right">
                                            {holding.pnlPercentage !== undefined ? (
                                                <div className="flex flex-col items-end gap-1">
                                                    <span
                                                        className={`font-mono font-bold ${getPnLColorClass(
                                                            holding.pnl || 0
                                                        )}`}
                                                    >
                                                        {formatPnLPercentage(holding.pnlPercentage)}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        ${Math.abs(holding.pnl || 0).toFixed(2)}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </TableCell>

                                        {/* External Link */}
                                        <TableCell>
                                            <a
                                                href={`https://solscan.io/token/${holding.mint}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-muted-foreground hover:text-primary transition-colors"
                                                title="View on Solscan"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </a>
                                        </TableCell>

                                        {/* Trade Button */}
                                        <TableCell>
                                            <a
                                                href={`https://jup.ag/swap/SOL-${holding.mint}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg text-xs font-semibold transition-colors"
                                            >
                                                Trade
                                                <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        </TableCell>
                                    </motion.tr>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
