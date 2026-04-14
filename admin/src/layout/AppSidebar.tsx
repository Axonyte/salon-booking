"use client";
import React, { useEffect, useMemo } from "react";
import { useSidebar } from "../context/SidebarContext";
import { useBranch } from "@/context/BranchContext";
import SidebarHeader from "./sidebar/SidebarHeader";
import SidebarNavigation from "./sidebar/SidebarNavigation";
import SidebarFooter from "./sidebar/SidebarFooter";
import { useProfile } from "@/hooks/useProfile";
import { useBranches } from "@/hooks/useBranches";
import { mainNavItems, getBranchNavItems } from "./sidebar/constants";
import { usePathname } from "next/navigation";
import { NavItem } from "./sidebar/types";

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, setIsMobileOpen } = useSidebar();
  const pathname = usePathname();

  // Handle mobile sidebar auto-close on route change
  useEffect(() => {
    if (isMobileOpen) setIsMobileOpen(false);
  }, [pathname, setIsMobileOpen]);
  const { selectedBranch } = useBranch();

  const { data: profile } = useProfile();
  const { data: branches } = useBranches();

  const mainNavItemsResolved: NavItem[] = useMemo(() => {
    return mainNavItems.map((item) => {
      if (item.path !== "/branches") return item;
      if (!branches?.length) {
        return item;
      }
      return {
        ...item,
        path: undefined,
        subItems: branches.map((b) => ({
          name: b.name,
          path: `/branches/${b.id}`,
          exact: true,
          permission: "branches",
        })),
      };
    });
  }, [branches]);

  let branchNavItems = selectedBranch
    ? getBranchNavItems(selectedBranch.id, selectedBranch.name)
    : [];

  // If employee, remove Settings and Notifications from branch items
  if (profile?.role === "SUPER_ADMIN") {
    branchNavItems = branchNavItems.filter(
      (item) =>
        item.name !== "sidebar.settings" &&
        item.name !== "sidebar.notifications"
    );
  }

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 ltr:left-0 rtl:right-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 ltr:border-r rtl:border-l border-gray-200 
      ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
      ${isMobileOpen ? "translate-x-0" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full"}
      lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <SidebarHeader />
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
        <SidebarNavigation
          navItems={mainNavItemsResolved}
          branchNavItems={branchNavItems}
        />
      </div>
      <SidebarFooter />
    </aside>
  );
};

export default AppSidebar;
