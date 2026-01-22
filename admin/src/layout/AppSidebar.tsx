"use client";
import React, { useEffect } from "react";
import { useSidebar } from "../context/SidebarContext";
import { useBranch } from "@/context/BranchContext";
import SidebarHeader from "./sidebar/SidebarHeader";
import SidebarNavigation from "./sidebar/SidebarNavigation";
import SidebarFooter from "./sidebar/SidebarFooter";
import { useProfile } from "@/hooks/useProfile";
import { mainNavItems, getBranchNavItems } from "./sidebar/constants";
import { usePathname } from "next/navigation";

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, setIsMobileOpen } = useSidebar();
  const pathname = usePathname();

  // Handle mobile sidebar auto-close on route change
  useEffect(() => {
    if (isMobileOpen) setIsMobileOpen(false);
  }, [pathname, setIsMobileOpen]);
  const { selectedBranch } = useBranch();

  const { data: profile } = useProfile();

  let branchNavItems = selectedBranch
    ? getBranchNavItems(selectedBranch.id, selectedBranch.name)
    : [];

  // If super admin, remove Settings and Notifications from branch items
  if (profile?.role === "SUPER_ADMIN") {
    branchNavItems = branchNavItems.filter(
      (item) => item.name !== "Settings" && item.name !== "Notifications"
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
      <SidebarNavigation
        navItems={mainNavItems}
        branchNavItems={branchNavItems}
      />
      <SidebarFooter />
    </aside>
  );
};

export default AppSidebar;
