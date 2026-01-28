"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JupiterTerminalProps {
    className?: string;
}

export function JupiterTerminal({ className = "" }: JupiterTerminalProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Initialize Jupiter Terminal
        // This is a placeholder - actual implementation requires Jupiter Terminal SDK
        // Documentation: https://station.jup.ag/docs/terminal/terminal-integration

        const initJupiter = async () => {
            try {
                // Check if Jupiter Terminal script is loaded
                if (typeof window !== "undefined" && (window as any).Jupiter) {
                    const jupiter = (window as any).Jupiter;

                    // Initialize terminal with configuration
                    jupiter.init({
                        displayMode: "integrated",
                        integratedTargetId: "jupiter-terminal",
                        endpoint: process.env.NEXT_PUBLIC_SOLANA_RPC_URL,
                        defaultExplorer: "Solscan",
                        formProps: {
                            fixedInputMint: true,
                            fixedOutputMint: false,
                        },
                    });
                }
            } catch (error) {
                console.error("Failed to initialize Jupiter Terminal:", error);
            }
        };

        initJupiter();
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={className}
        >
            <Card className="glass-strong border-gradient">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="text-accent"
                        >
                            <path
                                d="M12 2L2 7L12 12L22 7L12 2Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M2 17L12 22L22 17"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M2 12L12 17L22 12"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <span>Jupiter Trading</span>
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    {/* Jupiter Terminal Container */}
                    <div
                        id="jupiter-terminal"
                        ref={containerRef}
                        className="min-h-[400px] rounded-lg overflow-hidden"
                    >
                        {/* Placeholder UI - Replace with actual Jupiter Terminal */}
                        <div className="glass rounded-lg p-6 text-center space-y-4">
                            <div className="w-16 h-16 mx-auto rounded-full bg-accent/10 flex items-center justify-center">
                                <svg
                                    width="32"
                                    height="32"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="text-accent"
                                >
                                    <path
                                        d="M12 2L2 7L12 12L22 7L12 2Z"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M2 17L12 22L22 17"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M2 12L12 17L22 12"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold mb-2">Jupiter Terminal</h3>
                                <p className="text-sm text-muted-foreground mb-4">
                                    Swap tokens instantly with the best rates on Solana
                                </p>
                            </div>

                            <div className="space-y-2 text-xs text-muted-foreground">
                                <p>🔄 Best price aggregation across all DEXs</p>
                                <p>⚡ Lightning-fast swaps</p>
                                <p>🔒 Connect your wallet to start trading</p>
                            </div>

                            <div className="pt-4">
                                <a
                                    href="https://jup.ag"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg font-semibold transition-colors"
                                >
                                    Open Jupiter
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M15 3h6v6"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M10 14L21 3"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </a>
                            </div>

                            <p className="text-xs text-muted-foreground pt-4 border-t border-border/30">
                                Note: Full Jupiter Terminal integration requires additional setup.
                                <br />
                                Visit{" "}
                                <a
                                    href="https://station.jup.ag/docs/terminal/terminal-integration"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent hover:underline"
                                >
                                    Jupiter Docs
                                </a>{" "}
                                for implementation details.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
