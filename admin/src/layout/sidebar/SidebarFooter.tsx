"use client";
import React from "react";
import { useSidebar } from "../../context/SidebarContext";
import { useI18n } from "@/i18n/I18nProvider";

const SidebarFooter: React.FC = () => {
    const { isExpanded, isMobileOpen, isHovered } = useSidebar();
    const { t } = useI18n();

    if (!(isExpanded || isHovered || isMobileOpen)) return null;

    return (
        <div className="py-4 border-t border-gray-100 dark:border-gray-800">
            <p className="text-[10px] text-gray-400 text-center font-medium">
                {t("sidebar.footer")}
            </p>
        </div>
    );
};

export default SidebarFooter;
