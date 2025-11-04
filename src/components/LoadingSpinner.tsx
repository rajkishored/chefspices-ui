import React, { useState, useEffect } from "react";
import { GiDrill } from "react-icons/gi";

export default function () {
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 431);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="flex justify-center items-center w-full h-screen">
      <div className="w-[20%]">
        <img className="w-[40%]" src="/drill.gif" />
      </div>
    </div>
  );
}
