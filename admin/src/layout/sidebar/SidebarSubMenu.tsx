"use client";
import React from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";

interface SidebarSubMenuProps {
    subItems: {
        name: string;
        path: string;
        exact?: boolean;
        pro?: boolean;
        new?: boolean;
        icon?: React.ReactNode;
    }[];
    isOpen: boolean;
    height: number;
    isActive: (path: string, exact?: boolean) => boolean;
    onRef: (el: HTMLDivElement | null) => void;
}

const SidebarSubMenu: React.FC<SidebarSubMenuProps> = ({
    subItems,
    isOpen,
    height,
    isActive,
    onRef,
}) => {
    const { t } = useI18n();
    return (
        <div
            ref={onRef}
            className="overflow-hidden transition-all duration-300"
            style={{
                height: isOpen ? `${height}px` : "0px",
            }}
        >
            <ul className="mt-2 space-y-1 ml-9">
                {subItems.map((subItem) => (
                    <li key={subItem.path}>
                        <Link
                            href={subItem.path}
                            className={`menu-dropdown-item ${isActive(subItem.path, subItem.exact)
                                ? "menu-dropdown-item-active"
                                : "menu-dropdown-item-inactive"
                                }`}
                        >
                            {subItem.icon && (
                                <span className="mr-2">
                                    {subItem.icon}
                                </span>
                            )}
                            {t(subItem.name)}
                            <span className="flex items-center gap-1 ml-auto">
                                {subItem.new && (
                                    <span
                                        className={`ml-auto ${isActive(subItem.path, subItem.exact)
                                            ? "menu-dropdown-badge-active"
                                            : "menu-dropdown-badge-inactive"
                                            } menu-dropdown-badge `}
                                    >
                                        {t("reports.new")}
                                    </span>
                                )}
                                {subItem.pro && (
                                    <span
                                        className={`ml-auto ${isActive(subItem.path, subItem.exact)
                                            ? "menu-dropdown-badge-active"
                                            : "menu-dropdown-badge-inactive"
                                            } menu-dropdown-badge `}
                                    >
                                        pro
                                    </span>
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default SidebarSubMenu;
