"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Home } from "lucide-react";
import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/data/navLinks";
import { useActiveLink } from "@/lib/hooks/useActiveLink";
import { NAV_ICONS } from "./navIcons";

export type NavState = "hidden" | "dot" | "expanded";

type Props = {
  state?: NavState;
  onExpand?: () => void;
  autoExpand?: boolean;
};

const LINK_BASE_CLASS =
  "group/nav relative flex h-[36px] w-[36px] items-center justify-center rounded-full text-white transition-[color,background] duration-200 hover:bg-[var(--accent-glow)] hover:text-white";
const TOOLTIP_CLASS =
  "pointer-events-none absolute top-[calc(100%+10px)] left-1/2 z-10 -translate-x-1/2 -translate-y-[4px] whitespace-nowrap rounded-[6px] border border-[var(--border)] bg-[rgba(7,8,15,0.95)] px-[10px] py-[5px] font-[var(--font-mono)] text-[0.68rem] font-medium tracking-[0.03em] text-[var(--text)] opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover/nav:translate-y-0 group-hover/nav:opacity-100 group-focus-visible/nav:translate-y-0 group-focus-visible/nav:opacity-100 max-md:hidden";

export function Navbar({ state = "expanded", onExpand, autoExpand = false }: Props) {
  const [hovered, setHovered] = useState(false);
  const isActive = useActiveLink();
  const expanded = state === "expanded";
  const linksOpen = hovered || autoExpand;

  useEffect(() => {
    if (expanded) onExpand?.();
  }, [expanded, onExpand]);

  if (state === "hidden") return null;

  return (
    <nav className="pointer-events-none fixed top-[20px] right-0 left-0 z-[100] flex flex-col items-center gap-[10px] [--accent-glow:rgba(248,250,252,0.15)] [--bg:#07080f] [--border:rgba(255,255,255,0.08)] [--text:#f1f5f9]">
      <div
        className={
          expanded
            ? "pointer-events-auto flex items-center rounded-full border border-[var(--border)] bg-[rgba(7,8,15,0.75)] p-[8px] backdrop-blur-[20px] transition-[background-color] duration-400"
            : "pointer-events-none flex h-[16px] w-[16px] items-center justify-center rounded-full bg-[var(--bg)]"
        }
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {!expanded && <Home size={9} className="text-white" />}

        {expanded && (
          <ul className="m-0 flex list-none gap-0 p-0 whitespace-nowrap">
            {NAV_LINKS.filter((link) => link.href === "/").map((link) => {
              const Icon = NAV_ICONS[link.href];
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-label={link.label}
                    className={
                      active
                        ? `${LINK_BASE_CLASS} bg-[var(--accent-glow)] text-[var(--card-orange)]`
                        : LINK_BASE_CLASS
                    }
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon size={16} />
                    <span className={TOOLTIP_CLASS}>{link.label}</span>
                  </Link>
                </li>
              );
            })}

            <motion.li
              className={
                linksOpen
                  ? "flex items-center gap-[4px] overflow-visible"
                  : "flex items-center gap-[4px] overflow-hidden"
              }
              initial={false}
              animate={{ width: linksOpen ? "auto" : 0, marginLeft: linksOpen ? 4 : 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {NAV_LINKS.filter((link) => link.href !== "/").map((link) => {
                const Icon = NAV_ICONS[link.href];
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-label={link.label}
                    className={
                      active
                        ? `${LINK_BASE_CLASS} bg-[var(--accent-glow)] text-[var(--card-orange)]`
                        : LINK_BASE_CLASS
                    }
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon size={16} />
                    <span className={TOOLTIP_CLASS}>{link.label}</span>
                  </Link>
                );
              })}
            </motion.li>
          </ul>
        )}
      </div>
    </nav>
  );
}
