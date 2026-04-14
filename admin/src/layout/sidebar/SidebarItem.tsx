"use client";
import React from "react";
import Link from "next/link";
import { useSidebar } from "../../context/SidebarContext";
import { ChevronDownIcon } from "../../icons/index";
import { NavItem } from "./types";
import { useI18n } from "@/i18n/I18nProvider";

interface SidebarItemProps {
    nav: NavItem;
    isActive: boolean;
    isOpen: boolean;
    onToggle?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ nav, isActive, isOpen, onToggle }) => {
    const { isExpanded, isMobileOpen, isHovered } = useSidebar();
    const { t } = useI18n();

    if (nav.subItems && nav.subItems.length > 0) {
        return (
            <button
                onClick={onToggle}
                className={`menu-item group ${isOpen ? "menu-item-active" : "menu-item-inactive"
                    } cursor-pointer ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"
                    }`}
            >
                <span
                    className={`${isOpen ? "menu-item-icon-active" : "menu-item-icon-inactive"
                        }`}
                >
                    {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{t(nav.name)}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                    <ChevronDownIcon
                        className={`ml-auto w-5 h-5 transition-transform duration-200 ${isOpen ? "rotate-180 text-brand-500" : ""
                            }`}
                    />
                )}
            </button>
        );
    }

    if (!nav.path) return null;

    return (
        <Link
            href={nav.path}
            className={`menu-item group ${isActive ? "menu-item-active" : "menu-item-inactive"
                }`}
        >
            <span
                className={`${isActive ? "menu-item-icon-active" : "menu-item-icon-inactive"
                    }`}
            >
                {nav.icon}
            </span>
            {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{t(nav.name)}</span>
            )}
        </Link>
    );
};

export default SidebarItem;
