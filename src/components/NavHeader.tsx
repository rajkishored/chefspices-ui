import Image from "next/image";
// import logo from "../assets/images/AmazingCareLogo.png";
import { NavHeaderProps } from "../types";

export function NavHeader({ isOpen }: NavHeaderProps) {
  return (
    <div className="p-4 flex items-center justify-center">
      {/* <Image src={logo} alt="logo" width={80} height={80} /> */}
    </div>
  );
}
