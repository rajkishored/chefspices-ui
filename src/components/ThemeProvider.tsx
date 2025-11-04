import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThemeProviderProps } from "../types";

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system">
      {children}
    </NextThemesProvider>
  );
}
