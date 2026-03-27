"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function LayoutClient({ children }) {
  const path = usePathname();
  const hideNavbar = path.startsWith("/auth") || path.startsWith("/onboarding");

  return (
    <>
      {children}
      {!hideNavbar && <Navbar />}
    </>
  );
}