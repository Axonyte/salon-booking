"use client";
import React, { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { branchService } from "@/services/branch.service";
import { useBranch } from "@/context/BranchContext";
import { ChevronDown, Check, Building2, Search, X } from "lucide-react";
import { useSidebar } from "@/context/SidebarContext";
import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";

export default function BranchSelector() {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { selectedBranch, setSelectedBranch, selectBranchAndNavigate } = useBranch();
    const { isMobileOpen } = useSidebar();
    const { t } = useI18n();

    const { data: branches = [], isLoading } = useQuery({
        queryKey: ["branches"],
        queryFn: async () => {
            const allBranches = await branchService.getAll();
            return allBranches.filter((branch) => branch.isActive !== false);
        },
    });

    const filteredBranches = branches.filter((branch) =>
        branch.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleSelect = (branch: any) => {
        selectBranchAndNavigate(branch);
        setIsOpen(false);
    };

    const clearSelection = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedBranch(null);
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-3 py-2.5 text-sm font-medium transition-all duration-200 border rounded-xl w-full lg:w-72 justify-between
                ${isOpen
                        ? "bg-white border-brand-500 ring-4 ring-brand-500/10 shadow-lg dark:bg-gray-900 dark:border-brand-500"
                        : "bg-white border-gray-200 hover:border-brand-300 hover:bg-gray-50/50 shadow-sm dark:bg-gray-900 dark:border-gray-800 dark:hover:border-gray-700"
                    } text-gray-700 dark:text-gray-200`}
            >
                <div className="flex items-center gap-3 truncate">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${selectedBranch ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800'}`}>
                        <Building2 size={16} />
                    </div>
                    <div className="flex flex-col items-start truncate text-left">
                        <span className="truncate font-semibold text-gray-900 dark:text-white leading-tight">
                            {selectedBranch ? selectedBranch.name : t("header.selectBranch")}
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
                            {selectedBranch ? t("header.activeBranch") : t("header.noSelection")}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {selectedBranch && (
                        <span
                            onClick={clearSelection}
                            className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 dark:hover:bg-red-500/10 transition-colors rounded-md"
                            title={t("header.clearSelection")}
                        >
                            <X size={14} />
                        </span>
                    )}
                    <ChevronDown
                        size={16}
                        className={`text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-brand-500" : ""}`}
                    />
                </div>
            </button>

            {isOpen && (
                <div className="absolute top-full mt-2 left-0 w-full lg:w-80 bg-white border border-gray-100 rounded-2xl shadow-xl shadow-gray-200/50 z-[100] dark:bg-gray-900 dark:border-gray-800 dark:shadow-black/50 overflow-hidden ring-1 ring-black/5">
                    {/* Search Area */}
                    <div className="p-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 backdrop-blur-sm">
                        <div className="relative group">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-500 transition-colors"
                            />
                            <input
                                type="text"
                                placeholder={t("header.filterBranches")}
                                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-gray-950 dark:border-gray-700 dark:text-white transition-all shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>

                    {/* List Area */}
                    <div className="max-h-[320px] overflow-y-auto overflow-x-hidden p-2 space-y-1">
                        {isLoading ? (
                            // ... loading skeleton ...
                            <div className="p-4 space-y-3">
                                <div className="h-10 bg-gray-100 rounded-lg animate-pulse dark:bg-gray-800"></div>
                                <div className="h-10 bg-gray-100 rounded-lg animate-pulse dark:bg-gray-800"></div>
                            </div>
                        ) : filteredBranches.length > 0 ? (
                            filteredBranches.map((branch) => {
                                const branchId = branch.id;
                                const selectedBranchId = selectedBranch?.id || null;
                                const isSelected = Boolean(selectedBranchId && branchId && String(selectedBranchId) === String(branchId));

                                return (
                                    <button
                                        key={String(branchId || branch.name)}
                                        onClick={() => handleSelect(branch)}
                                        className={`w-full flex items-center justify-between px-3 py-3 text-sm rounded-xl transition-all duration-200 group ${isSelected
                                            ? "bg-brand-50 text-brand-900 dark:bg-brand-500/20 dark:text-brand-100 ring-1 ring-brand-200 dark:ring-brand-500/30"
                                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800 border border-transparent"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className={`flex items-center justify-center w-8 h-8 rounded-lg shrink-0 text-xs font-bold transition-colors ${isSelected
                                                ? 'bg-brand-200 text-brand-700 dark:bg-brand-500/40 dark:text-brand-200'
                                                : 'bg-gray-100 text-gray-500 group-hover:bg-white group-hover:shadow-sm dark:bg-gray-800 dark:text-gray-400 dark:group-hover:bg-gray-700'
                                                }`}>
                                                {branch.name ? branch.name.substring(0, 2).toUpperCase() : "??"}
                                            </div>
                                            <div className="flex flex-col items-start truncate">
                                                <span className={`font-medium truncate ${isSelected ? 'text-brand-900 dark:text-brand-50' : 'text-gray-900 dark:text-white'}`}>
                                                    {branch.name}
                                                </span>
                                                <span className={`text-xs truncate ${isSelected ? 'text-brand-500 dark:text-brand-300' : 'text-gray-400'}`}>
                                                    {branch.address || t("header.noAddress")}
                                                </span>
                                            </div>
                                        </div>
                                        {isSelected && (
                                            <div className="bg-brand-500 text-white p-1 rounded-full shadow-sm shadow-brand-500/50">
                                                <Check size={12} strokeWidth={3} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <Building2 size={32} className="text-gray-200 mb-2 dark:text-gray-700" />
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{t("header.noBranchesFound")}</p>
                                <p className="text-xs text-gray-500">{t("header.tryDifferentSearch")}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="p-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                        <Link
                            href="/branches"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-brand-600 bg-brand-50 rounded-xl hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:hover:bg-brand-500/20 transition-all active:scale-[0.98]"
                        >
                            <span>{t("header.createNewBranch")}</span>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
