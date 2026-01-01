import React from "react";

export default function FormSkeleton({ fields = 4 }) {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(fields)].map((_, i) => (
                    <div key={i} className="space-y-2">
                        <div className="h-4 w-24 bg-gray-200 rounded dark:bg-gray-700"></div>
                        <div className="h-10 w-full bg-gray-100 rounded-lg dark:bg-white/5"></div>
                    </div>
                ))}
            </div>
            <div className="flex justify-end pt-4">
                <div className="h-10 w-32 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
            </div>
        </div>
    );
}
