import type { ReactNode } from "react";
import { FlaskConical, Network, Package, Terminal } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { EDITION_META } from "../data/types";
import { Badge } from "./Badge";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-canvas text-text-primary">
      <header className="sticky top-0 z-20 border-b border-outline-variant bg-surface-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <Link to="/potions" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md text-accent-primary">
                <img
                  src="/favicon.svg"
                  alt="potionpedia-favicon"
                  className="h-10 w-10 object-contain"
                />
              </div>
              <span className="font-heading text-[20px] font-bold tracking-tight text-text-primary">
                Potionpedia
              </span>
            </Link>
            <Badge tone="teal" mono>
              {EDITION_META.label}
            </Badge>
          </div>

          <nav className="flex items-center gap-1" aria-label="メインナビゲーション">
            <NavLink
              to="/potions"
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[14px] font-bold transition-colors duration-120 ${
                  isActive
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "text-text-secondary hover:bg-surface-mid hover:text-text-primary"
                }`
              }
            >
              <FlaskConical className="h-4 w-4" />
              <span>ポーション</span>
            </NavLink>
            <NavLink
              to="/ingredients"
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[14px] font-bold transition-colors duration-120 ${
                  isActive
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "text-text-secondary hover:bg-surface-mid hover:text-text-primary"
                }`
              }
            >
              <Package className="h-4 w-4" />
              <span>醸造材料</span>
            </NavLink>
            <NavLink
              to="/tree"
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[14px] font-bold transition-colors duration-120 ${
                  isActive
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "text-text-secondary hover:bg-surface-mid hover:text-text-primary"
                }`
              }
            >
              <Network className="h-4 w-4" />
              <span>醸造ツリー</span>
            </NavLink>
            <NavLink
              to="/command"
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[14px] font-bold transition-colors duration-120 ${
                  isActive
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "text-text-secondary hover:bg-surface-mid hover:text-text-primary"
                }`
              }
            >
              <Terminal className="h-4 w-4" />
              <span>コマンド生成</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>

      <footer className="border-t border-outline-variant bg-surface-lowest">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6 py-4 text-[12px] text-text-secondary">
          <span>Potionpedia — Minecraft Java Edition 準拠ポーション・醸造辞典</span>
          <span className="font-mono-num">工程時間: 20秒 / 工程</span>
        </div>
      </footer>
    </div>
  );
}
