import { useRouter } from "next/router";
import React, { useState, useEffect, useRef } from "react";
import { FaRegUserCircle, FaSignOutAlt } from "react-icons/fa";
import { ThemeToggle } from "./ThemeToggle";
import { useTheme } from "next-themes";
import {
  Menu,
  X,
  AlarmClockCheck,
  MoveLeft,
  MoveRight,
  CircleChevronLeft,
  CircleChevronRight,
  MenuSquareIcon,
  UserCogIcon,
  PercentDiamond,
  Truck,
  Timer,
  User,
  BookDashed,
  CheckCircle,
  Stamp,
  Calculator,
  FileCheck,
} from "lucide-react";
import { GiCardPickup } from "react-icons/gi";

export interface User {
  role?: string;
  name?: string;
  profilePic?: string;
}

interface NavbarProps {
  onToggleSidebar: () => void;
  activeTitle: string;
  user?: User;
  isSidebarOpen: boolean;
}

const navRoutes = [
  {
    name: "Set Route",
    icon: <BookDashed size={22} />,
    badge: null,
    route: "/setRoute",
  },
  {
    name: "Service Request",
    icon: <CheckCircle size={20} />,
    route: "/RequestServices",
    badge: null,
  },
  {
    name: "Approval",
    icon: <Stamp size={22} />,
    badge: null,
    route: "/approvalPending",
  },
  {
    name: "Estimate",
    icon: <Calculator size={22} />,
    badge: null,
    route: "/EstimatePending",
  },
  {
    name: "Final Job card",
    icon: <FileCheck size={22} />,
    badge: null,
    route: "/finalJobCard",
  },
  {
    name: "Pickup from Customer",
    icon: <Timer size={20} />,
    route: "/logistics_update_status",
    badge: null,
  },
  {
    name: "Deliver to Service centre",
    icon: <Truck size={20} />,
    route: "/logistics_delivered_status",
    badge: null,
  },
  {
    name: "Pickup from Service centre",
    icon: <GiCardPickup size={20} />,
    route: "/logistics_pickup_status",
    badge: null,
  },
  {
    name: "Deliver to Customer",
    icon: <User size={20} />,
    route: "/logistics_customer_status",
    badge: null,
  },
];

export function Navbar({ onToggleSidebar, isSidebarOpen }: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { theme } = useTheme();
  const [user, setUser] = useState<User>({ role: "" });

  const [isMobileView, setIsMobileView] = useState<boolean>(false);
  const activeRoute = navRoutes.find(
    (route) => route.route === router.pathname
  );
  const activeTitle = activeRoute ? activeRoute.name : "";

  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    let userObj: any = null;
    const sessionData = sessionStorage.getItem("userData");
    if (sessionData) {
      userObj = JSON.parse(sessionData);
    } else {
      const localData = localStorage.getItem("userData");
      if (localData) {
        userObj = JSON.parse(localData);
      }
    }

    if (userObj && typeof userObj.name === "string") {
      setUser({ role: userObj.name || "" });
      setUserName(userObj.name || "");
    }
  }, []);

  console.log("user", user);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 431);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
        setOpenDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);

    setTimeout(() => {
      sessionStorage.clear();
      localStorage.clear();

      router.push("/login");
    }, 100);
  };

  const toggleDropdown = (menu: string) => {
    setOpenDropdown(openDropdown === menu ? null : menu);
    if (dropdownOpen) {
      setDropdownOpen(false);
    }
  };

  const toggleProfileDropdown = () => {
    setDropdownOpen(!dropdownOpen);
    if (openDropdown) {
      setOpenDropdown(null);
    }
  };

  return (
    <header className="bg-white px-6 py-4 flex justify-between items-center shadow-lg border-b-2  border-t-12 border-t-red-700  border-b-red-600 relative overflow-visible z-50">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="group p-3 transition-all duration-300 "
        >
          {isSidebarOpen ? (
            <Menu className="h-10 w-10 text-red-600 group-hover:text-red-700 transition-colors duration-200 cursor-pointer" />
          ) : (
            <MenuSquareIcon className="h-10 w-10 text-red-600 group-hover:text-red-700 transition-colors duration-200 cursor-pointer" />
          )}
        </button>

        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-700 bg-clip-text text-transparent">
            {activeTitle}
          </h2>
        </div>
      </div>

      <div className={`relative  `}>
        <ThemeToggle />
      </div>

      <div className="flex items-center gap-6">
        <nav
          className="hidden md:flex gap-6 font-medium relative"
          ref={dropdownRef}
        ></nav>

        <div className="relative" ref={profileRef}>
          <div
            className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-gradient-to-r from-gray-50 to-green-50 hover:from-gray-100 hover:to-green-100 transition-all duration-300 shadow-md hover:shadow-lg border border-gray-200"
            onClick={toggleProfileDropdown}
          >
            <span className="text-gray-800 font-semibold">{userName}</span>
            <div className="relative">
              <UserCogIcon className="h-5 w-5 text-gray-700" />
              {/* <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full border-2 border-white shadow-sm"></div> */}
            </div>
          </div>

          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-64 bg-white shadow-2xl rounded-xl border-2 border-green-100 z-[1001] overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-red-700 h-1"></div>

              <ul className="py-2">
                <li className="px-4 py-3 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-50 text-red-600 hover:text-red-700 cursor-pointer transition-all duration-200 flex items-center gap-3">
                  <FaSignOutAlt className="h-5 w-5" />
                  <span className="font-medium" onClick={handleLogout}>
                    Logout
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-300 to-transparent opacity-30"></div>
    </header>
  );
}
