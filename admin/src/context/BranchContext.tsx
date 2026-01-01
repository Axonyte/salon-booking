"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Branch } from "@/services/branch.service";

interface BranchContextType {
    selectedBranch: Branch | null;
    setSelectedBranch: (branch: Branch | null) => void;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export const BranchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

    // Initialize from local storage if available
    useEffect(() => {
        const storedBranch = localStorage.getItem("selectedBranch");
        if (storedBranch) {
            try {
                setSelectedBranch(JSON.parse(storedBranch));
            } catch (e) {
                console.error("Failed to parse stored branch", e);
                localStorage.removeItem("selectedBranch");
            }
        }
    }, []);

    // Update local storage when state changes
    const handleSetBranch = (branch: Branch | null) => {
        setSelectedBranch(branch);
        if (branch) {
            localStorage.setItem("selectedBranch", JSON.stringify(branch));
        } else {
            localStorage.removeItem("selectedBranch");
        }
    };

    return (
        <BranchContext.Provider value={{ selectedBranch, setSelectedBranch: handleSetBranch }}>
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
