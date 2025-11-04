// "use client";
// import { useTheme } from "next-themes";
// import { useState, useEffect } from "react";
// import { FaSun, FaMoon } from "react-icons/fa";

// export function ThemeToggle() {
//   const { systemTheme, theme, setTheme } = useTheme();
//   const [mounted, setMounted] = useState<boolean>(false);

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   const renderThemeChanger = () => {
//     if (!mounted) return null;

//     const currentTheme = theme === "system" ? systemTheme : theme;

//     if (currentTheme === "dark") {
//       return (
//         <FaSun
//           className="w-7 h-7 cursor-pointer text-yellow-400"
//           onClick={() => setTheme("light")}
//         />
//       );
//     } else {
//       return (
//         <FaMoon
//           className="w-7 h-7 cursor-pointer text-gray-700"
//           onClick={() => setTheme("dark")}
//         />
//       );
//     }
//   };

//   return <>{renderThemeChanger()}</>;
// }

"use client";
import { useEffect } from "react";
import { useTheme } from "next-themes";
import { FaSun } from "react-icons/fa";

export function ThemeToggle() {
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme("light");
  }, [setTheme]);

  return "";
}
