import React from "react";

interface TableSkeletonProps {
    rows?: number;
    cols?: number;
}

export default function TableSkeleton({ rows = 5, cols = 5 }: TableSkeletonProps) {
    return (
        <div className="w-full animate-pulse bg-white rounded-2xl border border-gray-100 dark:bg-white/[0.03] dark:border-gray-800">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <div className="h-4 bg-gray-200 rounded w-1/4 dark:bg-gray-700"></div>
            </div>
            <div className="p-4 space-y-4">
                {[...Array(rows)].map((_, i) => (
                    <div key={i} className="flex gap-4">
                        {[...Array(cols)].map((_, j) => (
                            <div key={j} className={`h-4 bg-gray-100 rounded dark:bg-gray-800 ${j === 0 ? "w-12" : "flex-1"}`}></div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
