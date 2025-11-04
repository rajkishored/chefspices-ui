import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import { Navbar } from "./Navbar";
import { LayoutProps } from "../types";

export default function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [activeTitle, setActiveTitle] = useState<string>("Dashboard");
  const router = useRouter();
  const sidebarRef = useRef<HTMLDivElement>(null);

  const routeTitles: Record<string, string> = {
    "/home": "Dashboard",
    "/survey": "Survey",
    "/questions": "Questions",
    "/account": "Account",
  };

  useEffect(() => {
    setActiveTitle(routeTitles[router.pathname] || "Dashboard");
  }, [router.pathname]);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else if (window.innerWidth >= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(false);
      }
    }

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node) &&
        window.innerWidth < 768
      ) {
        setIsSidebarOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="flex h-screen bg-gray-100">
      <div ref={sidebarRef}>
        <Sidebar
          isOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          activeTitle={activeTitle}
          isSidebarOpen={isSidebarOpen}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
