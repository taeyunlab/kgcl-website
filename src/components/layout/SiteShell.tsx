"use client";

import { useState, type ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import MobileDrawer from "./MobileDrawer";
import SiteFooter from "./SiteFooter";

interface SiteShellProps {
  children: ReactNode;
}

export default function SiteShell({ children }: SiteShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <SiteHeader onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <main>{children}</main>
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <SiteFooter />
    </>
  );
}
