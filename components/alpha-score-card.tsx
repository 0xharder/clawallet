"use client";

import { motion } from "framer-motion";
import { Trophy, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { AlphaScore } from "@/lib/types";
import { formatWinrate } from "@/lib/analytics/alpha-score";

interface AlphaScoreCardProps {
    alphaScore: AlphaScore;
}

export function AlphaScoreCard({ alphaScore }: AlphaScoreCardProps) {
    const getRatingIcon = () => {
        if (alphaScore.rating === "Diamond Hands") {
            return <Trophy className="w-5 h-5" />;
        } else if (alphaScore.rating === "Degen") {
            return <TrendingUp className="w-5 h-5" />;
        } else {
            return <TrendingDown className="w-5 h-5" />;
        }
    };

    const getRatingGlow = () => {
        // Flat design - no glow effects
        return "";
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
        >
            <Card className={`glass-strong border-gradient ${getRatingGlow()}`}>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span className="text-lg">Alpha Reaction Score</span>
                        <Badge
                            variant="outline"
                            className={`${alphaScore.ratingColor} border-current font-bold`}
                        >
                            <span className="flex items-center gap-1">
                                {getRatingIcon()}
                                {alphaScore.rating}
                            </span>
                        </Badge>
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Winrate Gauge */}
                    <div className="relative">
                        <div className="flex items-center justify-center mb-4">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.7, type: "spring" }}
                                className="relative w-40 h-40"
                            >
                                {/* Circular Progress */}
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                    {/* Background circle */}
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="45"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        className="text-muted/20"
                                    />

                                    {/* Progress circle */}
                                    <motion.circle
                                        cx="50"
                                        cy="50"
                                        r="45"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        strokeLinecap="round"
                                        className={alphaScore.ratingColor}
                                        strokeDasharray={`${2 * Math.PI * 45}`}
                                        initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
                                        animate={{
                                            strokeDashoffset: 2 * Math.PI * 45 * (1 - alphaScore.winrate / 100),
                                        }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        style={{
                                            filter: "drop-shadow(0 0 8px currentColor)",
                                        }}
                                    />
                                </svg>

                                {/* Center text */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <motion.span
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: 0.5 }}
                                        className={`text-4xl font-bold font-mono ${alphaScore.ratingColor}`}
                                    >
                                        {formatWinrate(alphaScore.winrate)}
                                    </motion.span>
                                    <span className="text-xs text-muted-foreground mt-1">Winrate</span>
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/30">
                        <div className="text-center">
                            <p className="text-2xl font-bold font-mono text-primary">
                                {alphaScore.totalTrades}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Total Trades</p>
                        </div>

                        <div className="text-center">
                            <p className="text-2xl font-bold font-mono text-primary">
                                {alphaScore.wins}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Wins</p>
                        </div>

                        <div className="text-center">
                            <p className="text-2xl font-bold font-mono text-destructive">
                                {alphaScore.losses}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Losses</p>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="pt-4 border-t border-border/30">
                        <p className="text-xs text-muted-foreground text-center">
                            Based on last {alphaScore.totalTrades} swap transactions.
                            A &quot;win&quot; is a token that reached $1M marketcap or generated 2x profit.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
