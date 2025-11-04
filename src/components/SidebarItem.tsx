import { SidebarItemProps } from "../types";

export function SidebarItem({ icon, title, isOpen }: SidebarItemProps) {
  return (
    <div className="flex items-center justify-center md:justify-start gap-3 p-4 hover:bg-gray-200 rounded-lg w-full">
      {icon}
      {isOpen && <span className="whitespace-nowrap">{title}</span>}
    </div>
  );
}
