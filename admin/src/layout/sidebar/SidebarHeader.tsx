"use client";
import React from "react";
import Link from "next/link";
import { useSidebar } from "../../context/SidebarContext";
import { useBranch } from "@/context/BranchContext";
import { Building2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

const SidebarHeader: React.FC = () => {
    const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
    const { selectedBranch } = useBranch();
    const { t } = useI18n();

    return (
        <div
            className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
        >
            <Link href="/" className="flex items-center gap-2">
                {isExpanded || isHovered || isMobileOpen ? (
                    <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center">
                            {selectedBranch ? (
                                <Building2 size={24} className="text-white" />
                            ) : (
                                <span className="text-white font-black text-lg">W</span>
                            )}
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-gray-900 dark:text-white tracking-tight leading-none mb-1">
                                {selectedBranch ? selectedBranch.name : t("header.brand")}
                            </h1>
                            {selectedBranch ? (
                                <p className="text-[10px] font-bold uppercase tracking-widest text-brand-500 leading-none">
                                    {t("sidebar.branchAdmin")}
                                </p>
                            ) : null}
                        </div>
                    </div>
                ) : (
                    <div className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center">
                        {selectedBranch ? (
                            <Building2 size={24} className="text-white" />
                        ) : (
                            <span className="text-white font-black text-lg">W</span>
                        )}
                    </div>
                )}
            </Link>
        </div>
    );
};

export default SidebarHeader;
