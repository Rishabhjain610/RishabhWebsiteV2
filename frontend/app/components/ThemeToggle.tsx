"use client";

import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { HiSun, HiMoon } from "react-icons/hi";
import { cn } from "../../lib/utils";

export type BuiltInAnimation =
  | "circle"
  | "circle-left"
  | "circle-right"
  | "circle-top-left"
  | "circle-top-right"
  | "circle-bottom-left"
  | "circle-bottom-right"
  | "splitreveal-horizontal"
  | "chevron-wipe-right";

export type GifAnimation = {
  type: "gif";
  link: string;
};

export interface ThemeToggleProps {
  LightTheme?: string;
  DarkTheme?: string;
  animation?: BuiltInAnimation | GifAnimation;
  duration?: string;
  className?: string;
}

function parseDurationMs(duration: string): number {
  const trimmed = duration.trim().toLowerCase();
  if (trimmed.endsWith("ms")) return parseFloat(trimmed) || 500;
  if (trimmed.endsWith("s")) return (parseFloat(trimmed) || 1) * 1000;
  return Number(trimmed) || 1000;
}

function getOrigin(
  animation: BuiltInAnimation,
  event: React.MouseEvent<HTMLButtonElement>
): { x: number; y: number } {
  const w = window.innerWidth;
  const h = window.innerHeight;

  switch (animation) {
    case "circle-left":
      return { x: 0, y: h / 2 };
    case "circle-right":
      return { x: w, y: h / 2 };
    case "circle-top-left":
      return { x: 0, y: 0 };
    case "circle-top-right":
      return { x: w, y: 0 };
    case "circle-bottom-left":
      return { x: 0, y: h };
    case "circle-bottom-right":
      return { x: w, y: h };
    case "circle":
    default:
      return { x: event.clientX, y: event.clientY };
  }
}

export default function ThemeToggle({
  LightTheme = "light",
  DarkTheme = "dark",
  animation = "circle-left",
  duration = "1s",
  className,
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? resolvedTheme ?? DarkTheme : DarkTheme;
  const isDark = currentTheme === DarkTheme;

  const handleToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = isDark ? LightTheme : DarkTheme;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const applyTheme = () => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      document.documentElement.classList.toggle("dark", nextTheme === DarkTheme);
      document.documentElement.style.colorScheme =
        nextTheme === DarkTheme ? "dark" : "light";
    };

    if (!document.startViewTransition || prefersReducedMotion) {
      applyTheme();
      return;
    }

    const durationMs = parseDurationMs(duration);

    if (typeof animation === "object" && animation.type === "gif") {
      const styleId = "apex-theme-gif-transition";
      let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }

      styleEl.textContent = `
        ::view-transition-new(root) {
          mask: url('${animation.link}') center / 0% no-repeat;
          -webkit-mask: url('${animation.link}') center / 0% no-repeat;
          animation: apex-gif-reveal ${durationMs}ms ease-in-out forwards;
        }
        @keyframes apex-gif-reveal {
          from {
            mask-size: 0%;
            -webkit-mask-size: 0%;
          }
          to {
            mask-size: 300%;
            -webkit-mask-size: 300%;
          }
        }
      `;

      const transition = document.startViewTransition(() => {
        applyTheme();
      });

      await transition.finished.finally(() => {
        styleEl?.remove();
      });
      return;
    }

    if (animation === "chevron-wipe-right") {
      const transition = document.startViewTransition(() => {
        applyTheme();
      });

      await transition.ready;

      document.documentElement.animate(
        {
          clipPath: [
            "polygon(0% 0%, 0% 0%, 0% 50%, 0% 100%, 0% 100%)",
            "polygon(0% 0%, 125% 0%, 150% 50%, 125% 100%, 0% 100%)",
          ],
        },
        {
          duration: durationMs,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        }
      );
      return;
    }

    if (animation === "splitreveal-horizontal") {
      const transition = document.startViewTransition(() => {
        applyTheme();
      });

      await transition.ready;

      document.documentElement.animate(
        {
          clipPath: ["inset(0 50% 0 50%)", "inset(0 0 0 0)"],
        },
        {
          duration: durationMs,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        }
      );
      return;
    }

    const { x, y } = getOrigin(
      typeof animation === "string" ? animation : "circle",
      event
    );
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
        duration: durationMs,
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
        {isDark ? (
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
