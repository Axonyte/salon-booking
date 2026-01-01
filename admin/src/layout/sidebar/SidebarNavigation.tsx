"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSidebar } from "../../context/SidebarContext";
import { useBranch } from "@/context/BranchContext";
import { useUserProfile } from "@/hooks/api/useUserQueries";
import { HorizontaLDots } from "../../icons/index";
import { NavItem, OpenSubmenu } from "./types";
import SidebarItem from "./SidebarItem";
import SidebarSubMenu from "./SidebarSubMenu";
import { ChevronLeft, Building2 } from "lucide-react";

interface SidebarNavigationProps {
    navItems: NavItem[];
    branchNavItems: NavItem[];
}

const SidebarNavigation: React.FC<SidebarNavigationProps> = ({ navItems, branchNavItems }) => {
    const { isExpanded, isMobileOpen, isHovered } = useSidebar();
    const pathname = usePathname();
    const { selectedBranch, setSelectedBranch } = useBranch();
    const { data: user } = useUserProfile();

    const [openSubmenu, setOpenSubmenu] = useState<OpenSubmenu>(null);
    const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
    const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

    const isActive = useCallback(
        (path: string) => path === pathname || (pathname.startsWith(path) && path !== "/"),
        [pathname]
    );

    // Auto-expand/sync logic
    useEffect(() => {
        let submenuMatched = false;

        // Auto expand branch menu if selected and not already set
        if (selectedBranch && !openSubmenu) {
            setOpenSubmenu({ type: "branch", index: 0 });
        }

        ["main", "branch"].forEach((menuType) => {
            const items = menuType === "main" ? navItems : branchNavItems;
            items.forEach((nav, index) => {
                if (nav.subItems) {
                    nav.subItems.forEach((subItem) => {
                        if (isActive(subItem.path)) {
                            setOpenSubmenu({ type: menuType as any, index });
                            submenuMatched = true;
                        }
                    });
                }
            });
        });

        if (!submenuMatched && !selectedBranch) {
            setOpenSubmenu(null);
        }
    }, [pathname, isActive, selectedBranch, navItems, branchNavItems]);

    useEffect(() => {
        if (openSubmenu !== null) {
            const key = `${openSubmenu.type}-${openSubmenu.index}`;
            setTimeout(() => {
                if (subMenuRefs.current[key]) {
                    setSubMenuHeight((prev) => ({
                        ...prev,
                        [key]: subMenuRefs.current[key]?.scrollHeight || 0,
                    }));
                }
            }, 50);
        }
    }, [openSubmenu]);

    const handleToggle = (index: number, type: "main" | "branch") => {
        setOpenSubmenu((prev) =>
            prev?.type === type && prev?.index === index ? null : { type, index }
        );
    };

    const renderSection = (items: NavItem[], type: "main" | "branch", title: string) => {
        const filtered = items.filter(item => {
            if (!item.permission) return true;
            return user?.permissions?.includes(item.permission);
        }).map(item => ({
            ...item,
            subItems: item.subItems?.filter(sub => !sub.permission || user?.permissions?.includes(sub.permission))
        }));

        if (filtered.length === 0) return null;

        return (
            <div>
                <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 font-bold tracking-widest ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                    }`}>
                    {isExpanded || isHovered || isMobileOpen ? title : <HorizontaLDots />}
                </h2>
                <ul className="flex flex-col gap-2">
                    {filtered.map((nav, index) => (
                        <li key={nav.name}>
                            <SidebarItem
                                nav={nav}
                                isActive={nav.path ? isActive(nav.path) : false}
                                isOpen={openSubmenu?.type === type && openSubmenu?.index === index}
                                onToggle={() => handleToggle(index, type)}
                            />
                            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
                                <SidebarSubMenu
                                    subItems={nav.subItems}
                                    isOpen={openSubmenu?.type === type && openSubmenu?.index === index}
                                    height={subMenuHeight[`${type}-${index}`] || 0}
                                    isActive={isActive}
                                    onRef={(el) => subMenuRefs.current[`${type}-${index}`] = el}
                                />
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        );
    };

    return (
        <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar flex-1">
            <nav className="mb-6">
                <div className="flex flex-col gap-4">
                    {selectedBranch ? (
                        <>
                            <div className="mb-2">
                                <button
                                    onClick={() => setSelectedBranch(null)}
                                    className={`menu-item group menu-item-inactive mb-4 ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"
                                        }`}
                                >
                                    <span className="menu-item-icon-inactive">
                                        <ChevronLeft size={20} />
                                    </span>
                                    {(isExpanded || isHovered || isMobileOpen) && (
                                        <span className="menu-item-text font-bold text-sm">Return to Global</span>
                                    )}
                                </button>
                            </div>

                            {/* Directly render filtered branch sub-items as main items */}
                            <div>
                                <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 font-bold tracking-widest ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                                    }`}>
                                    {isExpanded || isHovered || isMobileOpen ? "Branch Management" : <HorizontaLDots />}
                                </h2>
                                <ul className="flex flex-col gap-2">
                                    {branchNavItems[0]?.subItems
                                        ?.filter(sub => !sub.permission || user?.permissions?.includes(sub.permission))
                                        .map((subItem) => (
                                            <li key={subItem.name}>
                                                <SidebarItem
                                                    nav={{
                                                        name: subItem.name,
                                                        icon: subItem.icon || <Building2 size={20} />,
                                                        path: subItem.path
                                                    }}
                                                    isActive={isActive(subItem.path)}
                                                    isOpen={false}
                                                />
                                            </li>
                                        ))}
                                </ul>
                            </div>
                        </>
                    ) : (
                        renderSection(navItems, "main", "Main Menu")
                    )}
                </div>
            </nav>
        </div>
    );
};

export default SidebarNavigation;
