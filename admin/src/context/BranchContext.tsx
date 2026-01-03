"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { usePathname, useParams, useRouter } from "next/navigation";
import { Branch, branchService } from "@/services/branch.service";

interface BranchContextType {
    selectedBranch: Branch | null;
    setSelectedBranch: (branch: Branch | null) => void;
    selectBranchAndNavigate: (branch: Branch) => void;
    branchIdFromUrl: string | null;
    isBranchRoute: boolean;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export const BranchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
    const pathname = usePathname();
    const params = useParams();
    const router = useRouter();

    // Extract branch ID from URL if on a branch route
    const branchIdFromUrl = params?.id as string | null;
    const isBranchRoute = pathname?.startsWith("/branch/") ?? false;

    // Sync branch context from URL when on branch routes
    useEffect(() => {
        const syncBranchFromUrl = async () => {
            if (isBranchRoute && branchIdFromUrl) {
                // If no branch selected or different branch, fetch and set
                if (!selectedBranch || selectedBranch.id !== branchIdFromUrl) {
                    try {
                        const branch = await branchService.getById(branchIdFromUrl);
                        setSelectedBranch(branch);
                        localStorage.setItem("selectedBranch", JSON.stringify(branch));
                    } catch (e) {
                        console.error("Failed to fetch branch from URL", e);
                    }
                }
            }
        };

        syncBranchFromUrl();
    }, [branchIdFromUrl, isBranchRoute]);

    // Initialize from local storage only if NOT on a branch route
    useEffect(() => {
        if (!isBranchRoute) {
            const storedBranch = localStorage.getItem("selectedBranch");
            if (storedBranch) {
                try {
                    setSelectedBranch(JSON.parse(storedBranch));
                } catch (e) {
                    console.error("Failed to parse stored branch", e);
                    localStorage.removeItem("selectedBranch");
                }
            }
        }
    }, [isBranchRoute]);

    // Update local storage when state changes
    const handleSetBranch = (branch: Branch | null) => {
        setSelectedBranch(branch);
        if (branch) {
            localStorage.setItem("selectedBranch", JSON.stringify(branch));
        } else {
            localStorage.removeItem("selectedBranch");
        }
    };

    // Select branch and navigate to its dashboard
    const selectBranchAndNavigate = (branch: Branch) => {
        handleSetBranch(branch);
        router.push(`/branch/${branch.id}`);
    };

    return (
        <BranchContext.Provider value={{
            selectedBranch,
            setSelectedBranch: handleSetBranch,
            selectBranchAndNavigate,
            branchIdFromUrl,
            isBranchRoute
        }}>
            {children}
        </BranchContext.Provider>
    );
};

export const useBranch = () => {
    const context = useContext(BranchContext);
    if (context === undefined) {
        throw new Error("useBranch must be used within a BranchProvider");
    }
    return context;
};
