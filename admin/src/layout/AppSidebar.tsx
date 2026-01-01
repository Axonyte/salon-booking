"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import { useBranch } from "@/context/BranchContext";
import { useUserProfile } from "@/hooks/api/useUserQueries";
import { Building2 } from "lucide-react";
import {
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  PieChartIcon,
  UserCircleIcon,
  UserIcon,
} from "../icons/index";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean; permission?: string }[];
  permission?: string;
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
    permission: "dashboard",
  },
  {
    icon: <PieChartIcon />,
    name: "Branches",
    path: "/branches",
    permission: "branches",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="6" cy="6" r="3" />
        <path d="M8.12 8.12 12 12" />
        <path d="M20 4 8.12 15.88" />
        <circle cx="6" cy="18" r="3" />
        <path d="M14.8 14.8 20 20" />
      </svg>
    ),
    name: "Services",
    path: "/services",
    permission: "services",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m7.5 4.27 9 5.15" />
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
    name: "Packages",
    path: "/packages",
    permission: "packages",
  },
  {
    icon: <UserIcon />,
    name: "Branch Admins",
    path: "/branch-admins",
    permission: "admins",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
    name: "Super Admins",
    path: "/super-admins",
    permission: "super_admins",
  },
  {
    icon: <UserCircleIcon />,
    name: "My Profile",
    path: "/profile",
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const { selectedBranch } = useBranch();
  const { data: user } = useUserProfile();

  const branchId = selectedBranch?.id;
  const branchNavItems: NavItem[] = selectedBranch && branchId ? [
    {
      name: selectedBranch.name,
      icon: <Building2 size={24} />,
      subItems: [
        { name: "Dashboard", path: `/branch/${branchId}`, permission: "dashboard" },
        { name: "Branch Profile", path: `/branch/${branchId}/branch/info`, permission: "branches" },
        { name: "Barbers", path: `/branch/${branchId}/barbers`, permission: "barbers" },
        { name: "Services", path: `/branch/${branchId}/services`, permission: "services" },
        { name: "Packages", path: `/branch/${branchId}/packages`, permission: "packages" },
        { name: "Bookings Board", path: `/branch/${branchId}/bookings/board`, permission: "bookings" },
        { name: "Bookings History", path: `/branch/${branchId}/bookings`, permission: "bookings" },
        { name: "Gallery", path: `/branch/${branchId}/gallery`, permission: "gallery" },
        { name: "Invoices", path: `/branch/${branchId}/invoices`, permission: "invoices" },
        { name: "Reports", path: `/branch/${branchId}/reports`, permission: "reports" },
        { name: "Settings", path: `/branch/${branchId}/settings`, permission: "settings" },
        { name: "Notifications", path: `/branch/${branchId}/notifications`, permission: "notifications" },
      ],
    },
  ] : [];

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others" | "branch";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback((path: string) => path === pathname || (pathname.startsWith(path) && path !== "/"), [pathname]);

  useEffect(() => {
    let submenuMatched = false;

    // Auto expand branch menu if selected and not already set
    if (selectedBranch && !openSubmenu) {
      setOpenSubmenu({ type: "branch", index: 0 });
    }

    ["main", "others", "branch"].forEach((menuType) => {
      let items: NavItem[] = [];
      if (menuType === "main") items = navItems;
      if (menuType === "branch") items = branchNavItems;

      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "others" | "branch",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched && !selectedBranch) {
      setOpenSubmenu(null);
    }
  }, [pathname, isActive, selectedBranch]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      setTimeout(() => {
        if (subMenuRefs.current[key]) {
          setSubMenuHeight((prevHeights) => ({
            ...prevHeights,
            [key]: subMenuRefs.current[key]?.scrollHeight || 0,
          }));
        }
      }, 50);
    }
  }, [openSubmenu, selectedBranch]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others" | "branch") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (
    itemsToRender: NavItem[],
    menuType: "main" | "others" | "branch"
  ) => {
    // Filter nav items based on user permissions
    const filteredItems = itemsToRender.filter(item => {
      if (!item.permission) return true;
      return user?.permissions?.includes(item.permission);
    }).map(item => {
      if (item.subItems) {
        return {
          ...item,
          subItems: item.subItems.filter(sub => {
            if (!sub.permission) return true;
            return user?.permissions?.includes(sub.permission);
          })
        };
      }
      return item;
    });

    return (
      <ul className="flex flex-col gap-2">
        {filteredItems.map((nav, index) => (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={`menu-item group ${openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
                  } cursor-pointer ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                  }`}
              >
                <span
                  className={`${openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                    }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200 ${openSubmenu?.type === menuType &&
                      openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                      }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  href={nav.path}
                  className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                    }`}
                >
                  <span
                    className={`${isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                      }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => {
                  subMenuRefs.current[`${menuType}-${index}`] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height:
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? `${subMenuHeight[`${menuType}-${index}`]}px`
                      : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {nav.subItems.map((subItem) => (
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
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
      ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
      ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
      >
        <Link href="/" className="flex items-center gap-2">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center">
                <span className="text-white font-black text-lg">S</span>
              </div>
              <div>
                <h1 className="text-xl font-black text-gray-900 dark:text-white tracking-tight leading-none">
                  Salon
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-widest text-brand-500 leading-none">
                  Super Admin
                </p>
              </div>
            </div>
          ) : (
            <div className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center">
              <span className="text-white font-black text-lg">S</span>
            </div>
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar flex-1">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            {selectedBranch && (
              <div>
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 font-bold tracking-widest ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                    }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    "Branch"
                  ) : (
                    <HorizontaLDots />
                  )}
                </h2>
                {renderMenuItems(branchNavItems, "branch")}
              </div>
            )}
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 font-bold tracking-widest ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <HorizontaLDots />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>
          </div>
        </nav>
      </div>

      {(isExpanded || isHovered || isMobileOpen) && (
        <div className="py-4 border-t border-gray-100 dark:border-gray-800">
          <p className="text-[10px] text-gray-400 text-center font-medium">
            © 2024 Salon Management
          </p>
        </div>
      )}
    </aside>
  );
};

export default AppSidebar;
