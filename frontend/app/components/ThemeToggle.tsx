"use client";

import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { HiSun, HiMoon } from "react-icons/hi";
import { cn } from "../../lib/utils";

export default function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? resolvedTheme ?? "dark" : "dark";

  const handleToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const applyTheme = () => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      document.documentElement.style.colorScheme = nextTheme;
    };

    if (!document.startViewTransition || prefersReducedMotion) {
      applyTheme();
      return;
    }

    const x = event.clientX;
    const y = event.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      applyTheme();
    });

    await transition.ready;

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  };

  return (
    <button
      type="button"
      suppressHydrationWarning
      aria-label="Toggle theme"
      onClick={handleToggle}
      className={cn(
        "rounded-full p-2 transition-all duration-500 ease-in-out flex-shrink-0",
        "text-text-primary",
        "hover:bg-accent-primary/15 hover:text-accent-primary hover:scale-110",
        "border border-transparent hover:border-accent-primary/40 hover:shadow-md hover:shadow-accent-primary/10",
        "w-10 h-10 flex items-center justify-center",
        className
      )}
    >
      <div className="relative w-[18px] h-[18px] flex items-center justify-center">
        {currentTheme === "dark" ? (
          <HiSun
            size={18}
            className="absolute transition-all duration-500 ease-in-out rotate-0 opacity-100"
          />
        ) : (
          <HiMoon
            size={18}
            className="absolute transition-all duration-500 ease-in-out opacity-100"
          />
        )}
      </div>
    </button>
  );
}
