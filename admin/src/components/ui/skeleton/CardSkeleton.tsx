import React from "react";

export default function CardSkeleton() {
    return (
        <div className="animate-pulse bg-white p-6 rounded-2xl border border-gray-100 dark:bg-white/[0.03] dark:border-gray-800">
            <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
                <div className="w-12 h-4 bg-gray-100 rounded dark:bg-gray-800"></div>
            </div>
            <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-3/4 dark:bg-gray-700"></div>
                <div className="h-4 bg-gray-100 rounded w-1/2 dark:bg-gray-800"></div>
            </div>
        </div>
    );
}
