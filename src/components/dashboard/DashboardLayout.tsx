// ── Dashboard Layout Component ──

"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
  className?: string;
}

export function DashboardLayout({ children, className }: DashboardLayoutProps) {
  return (
    <div className={cn("flex h-screen overflow-hidden", className)}>
      {/* TODO: Split layout – Map (60%) | Controls (40%), stacks on mobile */}
      {children}
    </div>
  );
}
