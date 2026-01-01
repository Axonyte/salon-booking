"use client";
import React from "react";
import Link from "next/link";

interface SidebarSubMenuProps {
    subItems: {
        name: string;
        path: string;
        pro?: boolean;
        new?: boolean;
    }[];
    isOpen: boolean;
    height: number;
    isActive: (path: string) => boolean;
    onRef: (el: HTMLDivElement | null) => void;
}

const SidebarSubMenu: React.FC<SidebarSubMenuProps> = ({
    subItems,
    isOpen,
    height,
    isActive,
    onRef,
}) => {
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
                    <li key={subItem.name}>
                        <Link
                            href={subItem.path}
                            className={`menu-dropdown-item ${isActive(subItem.path)
                                    ? "menu-dropdown-item-active"
                                    : "menu-dropdown-item-inactive"
                                }`}
                        >
                            {subItem.name}
                            <span className="flex items-center gap-1 ml-auto">
                                {subItem.new && (
                                    <span
                                        className={`ml-auto ${isActive(subItem.path)
                                                ? "menu-dropdown-badge-active"
                                                : "menu-dropdown-badge-inactive"
                                            } menu-dropdown-badge `}
                                    >
                                        new
                                    </span>
                                )}
                                {subItem.pro && (
                                    <span
                                        className={`ml-auto ${isActive(subItem.path)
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
