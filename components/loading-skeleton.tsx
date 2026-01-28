"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function LoadingSkeleton() {
    return (
        <div className="space-y-6">
            {/* Header Skeleton */}
            <Card className="glass-strong">
                <CardContent className="p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <Skeleton className="w-12 h-12 rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-4 w-48" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-10 w-48" />
                            <Skeleton className="h-3 w-32" />
                        </div>
                        <div className="space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-10 w-48" />
                            <Skeleton className="h-3 w-32" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Alpha Score Skeleton */}
                <Card className="glass-strong">
                    <CardHeader>
                        <Skeleton className="h-6 w-48" />
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex justify-center">
                            <Skeleton className="w-40 h-40 rounded-full" />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center space-y-2">
                                <Skeleton className="h-8 w-12 mx-auto" />
                                <Skeleton className="h-3 w-16 mx-auto" />
                            </div>
                            <div className="text-center space-y-2">
                                <Skeleton className="h-8 w-12 mx-auto" />
                                <Skeleton className="h-3 w-16 mx-auto" />
                            </div>
                            <div className="text-center space-y-2">
                                <Skeleton className="h-8 w-12 mx-auto" />
                                <Skeleton className="h-3 w-16 mx-auto" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Jupiter Terminal Skeleton */}
                <Card className="glass-strong">
                    <CardHeader>
                        <Skeleton className="h-6 w-40" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-[400px] w-full rounded-lg" />
                    </CardContent>
                </Card>
            </div>

            {/* Holdings Table Skeleton */}
            <Card className="glass-strong">
                <CardHeader>
                    <Skeleton className="h-6 w-48" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center gap-4">
                                <Skeleton className="w-8 h-8 rounded-full" />
                                <Skeleton className="h-4 flex-1" />
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export function WalletInputSkeleton() {
    return (
        <div className="w-full max-w-3xl mx-auto">
            <Card className="glass-strong">
                <CardContent className="p-6">
                    <Skeleton className="h-4 w-48 mb-3" />
                    <div className="flex gap-3">
                        <Skeleton className="h-12 flex-1" />
                        <Skeleton className="h-12 w-32" />
                    </div>
                    <Skeleton className="h-3 w-full mt-3" />
                </CardContent>
            </Card>
        </div>
    );
}
