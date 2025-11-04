import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  BookDashed,
  Building2,
  Calculator,
  CheckCircle,
  ChevronRight,
  Drill,
  FileCheck,
  MapPin,
  Package,
  Route,
  Stamp,
  Timer,
  Truck,
  User,
  User2,
  UserCog,
} from "lucide-react";
import chef from "../assets/images/cheflogo.png";
import Image from "next/image";
import { GiCardPickup, GiPayMoney } from "react-icons/gi";
import { RxDashboard } from "react-icons/rx";

interface SidebarProps {
  isOpen: boolean;
  onToggleSidebar: () => void;
}

export interface User {
  role?: string;
  name?: string;
  profilePic?: string;
}

interface NavRoute {
  name: string;
  icon: React.ReactNode;
  route?: string;
  badge?: string | null;
  submenu?: NavRoute[];
  auth?: string | string[];
}

export default function Sidebar({ isOpen, onToggleSidebar }: SidebarProps) {
  const router = useRouter();
  const [userRole, setUserRole] = useState<User>({ role: "HO" });
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  console.log("userRole", userRole);

  const navRoutes: NavRoute[] = [
    // {
    //   name: "Estimate Dashboard",
    //   icon: <BookDashed size={22} />,
    //   badge: null,
    //   route: "/dashboard_page",
    //   auth: ["HO"],
    // },
    // {
    //   name: "Executive",
    //   icon: <Drill size={22} />,
    //   badge: null,
    //   route: "/RequestServices",
    //   submenu: [
    //     {
    //       name: "Service Request",
    //       icon: <CheckCircle size={20} />,
    //       route: "/RequestServices",
    //       badge: null,
    //     },
    //     {
    //       name: "Approval",
    //       icon: <Stamp size={22} />,
    //       badge: null,
    //       route: "/approvalPending",
    //     },
    //   ],
    // },
    // {
    //   name: "Service Centre",
    //   icon: <MapPin size={22} />,
    //   badge: null,
    //   route: "/EstimatePending",
    //   submenu: [
    //     {
    //       name: "Estimate",
    //       icon: <Calculator size={22} />,
    //       badge: null,
    //       route: "/EstimatePending",
    //     },
    //     {
    //       name: "Final Job card",
    //       icon: <FileCheck size={22} />,
    //       badge: null,
    //       route: "/finalJobCard",
    //     },
    //   ],
    // },
    // {
    //   name: "Logistics",
    //   icon: <Package size={22} />,
    //   badge: null,
    //   route: "/logistics_update_status",

    //   submenu: [
    //     {
    //       name: "Pickup from Customer",
    //       icon: <Timer size={20} />,
    //       route: "/logistics_update_status",
    //       badge: null,
    //     },
    //     {
    //       name: "Deliver to Service centre",
    //       icon: <Truck size={20} />,
    //       route: "/logistics_delivered_status",
    //       badge: null,
    //     },
    //     {
    //       name: "Pickup from Service centre",
    //       icon: <GiCardPickup size={20} />,
    //       route: "/logistics_pickup_status",
    //       badge: null,
    //     },
    //     {
    //       name: "Deliver to Customer",
    //       icon: <User size={20} />,
    //       route: "/logistics_customer_status",
    //       badge: null,
    //     },
    //   ],
    // },

    {
      name: "Dashboard",
      icon: <RxDashboard size={22} />,
      badge: null,
      route: "/RequestServices",
      auth: ["HO"],
    },
    {
      name: "Set Route",
      icon: <Route size={22} />,
      badge: null,
      route: "/setRoute",
      auth: ["HO"],
    },
    {
      name: "Assign To Sales Man",
      icon: <UserCog size={22} />,
      badge: null,
      route: "/dashboard_page",
      auth: ["HO"],
    },
    {
      name: "Distributers",
      icon: <Building2 size={22} />,
      badge: null,
      route: "/dashboard_page",
      auth: ["HO"],
    },

    {
      name: "Sales man",
      icon: <User2 size={22} />,
      badge: null,
      route: "/dashboard_page",
      auth: ["HO"],
    },
    {
      name: "Payment Status",
      icon: <GiPayMoney size={22} />,
      badge: null,
      route: "/dashboard_page",
      auth: ["HO"],
    },
  ];

 // Check if user has access to a route based on auth
  const hasAccess = useCallback(
    (auth?: string | string[]): boolean => {
      // If no auth specified, allow access to everyone
      if (!auth) return true;

      // If user role not loaded yet, deny access
      if (!userRole.role) return false;

      // If auth is a string, convert to array for easier checking
      const allowedRoles = Array.isArray(auth) ? auth : [auth];

      // Check if user's role is in the allowed roles
      return allowedRoles.includes(userRole.role);
    },
    [userRole.role]
  );

  // Memoize active path check
  const isActive = useCallback(
    (path: string): boolean => router.pathname === path,
    [router.pathname]
  );

  // Check mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Load user data once
  useEffect(() => {
    const loadUserData = () => {
      try {
        const sessionData = sessionStorage.getItem("userData");
        const localData = localStorage.getItem("userData");
        const userData = sessionData || localData;

        if (userData) {
          const userObj = JSON.parse(userData);
          if (userObj.role) {
            setUserRole({ role: userObj.role });
          }
        }
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };

    loadUserData();
  }, []);

  const isSubmenuActive = useCallback(
    (submenu: NavRoute[]): boolean => {
      return submenu.some((item) => item.route && isActive(item.route));
    },
    [isActive]
  );

 // Filter routes based on user role and auth
  const routesToShow = useMemo(() => {
    return navRoutes.filter((route) => hasAccess(route.auth));
  }, [navRoutes, hasAccess]);

  // Optimized click handlers
  const handleSubmenuClick = useCallback(() => {
    if (isMobile) {
      onToggleSidebar();
    }
  }, [isMobile, onToggleSidebar]);

  const handleMouseEnter = useCallback(
    (routeName: string) => {
      if (!isMobile) {
        setHoveredItem(routeName);
      }
    },
    [isMobile]
  );

  const handleMouseLeave = useCallback(() => {
    if (!isMobile) {
      setHoveredItem(null);
    }
  }, [isMobile]);

  const handleMobileToggle = useCallback(
    (routeName: string) => {
      if (isMobile) {
        setHoveredItem((prev) => (prev === routeName ? null : routeName));
      }
    },
    [isMobile]
  );

  const renderNavItem = useCallback(
    (route: NavRoute, index: number) => {
      const hasSubmenu = route.submenu && route.submenu.length > 0;
      const isItemActive = hasSubmenu
        ? isSubmenuActive(route.submenu!)
        : route.route
          ? isActive(route.route)
          : false;

      if (hasSubmenu) {
        return (
          <div
            key={`${route.name}-${index}`}
            className="relative group"
            onMouseEnter={() => handleMouseEnter(route.name)}
            onMouseLeave={handleMouseLeave}
            onClick={() => handleMobileToggle(route.name)}
          >
            {/* Main menu item */}
            <div
              className={`group relative flex items-center transition-all duration-200 rounded-xl cursor-pointer ${
                isItemActive
                  ? "bg-gradient-to-r from-red-700 to-red-500 text-white shadow-lg shadow-green-500/25"
                  : "text-gray-700 hover:bg-green-50 hover:text-red-700"
              } ${isOpen ? "px-3 py-2.5" : "px-3 py-3 justify-center"}`}
            >
              <div className="flex-shrink-0 relative">
                {route.icon}
                {isItemActive && (
                  <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
                )}
              </div>

              {isOpen && (
                <div className="ml-3 flex items-center justify-between flex-1 min-w-0">
                  <span className="font-medium truncate">{route.name}</span>
                  <ChevronRight
                    size={16}
                    className={`transition-transform duration-200 ${
                      hoveredItem === route.name ? "rotate-90" : ""
                    }`}
                  />
                </div>
              )}

              {isItemActive && (
                <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-l-full" />
              )}
            </div>

            {/* Submenu */}
            {isOpen && (
              <div
                className={`ml-6 mt-1 space-y-1 transition-all duration-300 ease-out ${
                  hoveredItem === route.name
                    ? "max-h-96 opacity-100"
                    : "max-h-0 opacity-0 overflow-hidden"
                }`}
              >
                {route.submenu!.map((subItem, subIndex) => (
                  <Link
                    key={`${subItem.route}-${subIndex}`}
                    href={subItem.route || "#"}
                    prefetch={true}
                    shallow={false}
                  >
                    <div
                      className={`flex items-center px-3 py-2 transition-all duration-200 rounded-lg cursor-pointer ${
                        subItem.route && isActive(subItem.route)
                          ? "bg-green-100 text-red-700 border-l-2 border-red-500"
                          : "text-gray-600 hover:bg-gray-50 hover:text-red-600"
                      }`}
                      onClick={handleSubmenuClick}
                    >
                      <div className="flex-shrink-0 mr-3">{subItem.icon}</div>
                      <span className="text-sm font-medium truncate">
                        {subItem.name}
                      </span>
                      {subItem.badge && (
                        <span
                          className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                            subItem.route && isActive(subItem.route)
                              ? "bg-red-200 text-red-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {subItem.badge}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {!isOpen && hoveredItem === route.name && !isMobile && (
              <div className="absolute left-full top-0 ml-1 px-3 py-3 bg-white text-gray-700 text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 min-w-48 shadow-lg border border-gray-200">
                <div className="space-y-2">
                  <div className="font-semibold text-red-600 border-b border-red-500 pb-1">
                    {route.name}
                  </div>
                  {route.submenu!.map((subItem, subIndex) => (
                    <Link
                      key={`tooltip-${subItem.route}-${subIndex}`}
                      href={subItem.route || "#"}
                      prefetch={true}
                    >
                      <div
                        className="flex items-center space-x-2 px-2 py-1 rounded transition-colors duration-150 hover:bg-red-500 hover:text-white cursor-pointer"
                        onClick={handleSubmenuClick}
                      >
                        {subItem.icon}
                        <span className="text-xs">{subItem.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="absolute right-full top-4 w-2 h-2 bg-red-600 rotate-45" />
              </div>
            )}
          </div>
        );
      }

      // Regular nav item without submenu
      return (
        <Link
          key={`${route.route}-${index}`}
          href={route.route || "#"}
          prefetch={true}
          shallow={false}
        >
          <div
            className={`group relative flex items-center transition-all duration-200 rounded-xl cursor-pointer ${
              isItemActive
                ? "bg-gradient-to-r to-red-700 from-red-600 text-white shadow-lg shadow-green-500/25"
                : "text-gray-700 hover:bg-green-50 hover:text-red-700"
            } ${isOpen ? "px-3 py-3" : "px-3 py-3 justify-center"}`}
            onClick={handleSubmenuClick}
          >
            <div className="flex-shrink-0 relative">
              {route.icon}
              {isItemActive && (
                <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
              )}
            </div>

            {isOpen && (
              <div className="ml-3 flex items-center justify-between flex-1 min-w-0">
                <span className="font-medium truncate">{route.name}</span>
                {route.badge && (
                  <span
                    className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                      isItemActive
                        ? "bg-white/20 text-white"
                        : route.badge === "Pro"
                          ? "bg-gradient-to-r from-red-500 to-red-700 text-white"
                          : "bg-green-100 text-red-700"
                    }`}
                  >
                    {route.badge}
                  </span>
                )}
              </div>
            )}

            {!isOpen && (
              <div className="absolute left-full ml-2 px-3 py-2 bg-red-600 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
                <div className="flex items-center space-x-2">
                  <span>{route.name}</span>
                  {route.badge && (
                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-white/20">
                      {route.badge}
                    </span>
                  )}
                </div>
                <div className="absolute right-full top-1/2 transform -translate-y-1/2 w-2 h-2 bg-red-600 rotate-45" />
              </div>
            )}

            {isItemActive && (
              <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-l-full" />
            )}
          </div>
        </Link>
      );
    },
    [
      isActive,
      isSubmenuActive,
      isOpen,
      hoveredItem,
      isMobile,
      handleMouseEnter,
      handleMouseLeave,
      handleMobileToggle,
      handleSubmenuClick,
    ]
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onToggleSidebar}
        />
      )}

      <aside
        className={`fixed md:relative top-0 left-0 h-full z-50 transition-all duration-300 ease-out ${
          isOpen
            ? "w-72 translate-x-0"
            : "md:w-16 -translate-x-full md:translate-x-0"
        } bg-white/80 backdrop-blur-xl border-r border-green-200 border-t-12 border-t-red-700 border-b-12 border-b-red-700 shadow-xl`}
      >
        <div className="relative flex items-center justify-center px-4 border-b border-gray-100">
          <Image
            src={chef}
            alt="Sugar Logo"
            className="w-36 h-20 mt-3 object-contain"
          />
        </div>

        <nav className="px-3 py-4 space-y-1">
          {routesToShow.map((route, index) => renderNavItem(route, index))}
        </nav>
      </aside>
    </>
  );
}
