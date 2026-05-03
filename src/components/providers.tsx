// ── Providers Component ──

"use client";

import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>
        {children}
        <Toaster
          richColors
          position="bottom-right"
          closeButton
          toastOptions={{
            className: "!rounded-xl !border-border/60 !shadow-lg",
            duration: 3000,
          }}
        />
      </TooltipProvider>
    </ThemeProvider>
  );
}
