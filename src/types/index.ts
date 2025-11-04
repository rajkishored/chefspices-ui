export interface User {
  name?: string;
  profilePic?: string;
}

export interface NavbarProps {
  onToggleSidebar: () => void;
  activeTitle: string;
  user?: User;
  isSidebarOpen: boolean;
}

export interface SidebarProps {
  isOpen: boolean;
  onToggleSidebar: () => void;
}

export interface LayoutProps {
  children: React.ReactNode;
}

export interface NavHeaderProps {
  isOpen: boolean;
}

export interface SidebarItemProps {
  icon: React.ReactNode;
  title: string;
  isOpen: boolean;
}

export interface ThemeProviderProps {
  children: React.ReactNode;
}

export interface DropdownItem {
  name: string;
  icon: React.ReactNode;
  link?: string;
}
