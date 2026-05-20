"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "ホーム" },
  { href: "/timer", label: "タイマー" },
  { href: "/meditate", label: "瞑想" },
  { href: "/history", label: "履歴" },
  { href: "/profile", label: "設定" },
];

export function BottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/session") || pathname.startsWith("/reflect")) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-cyan/15 bg-navy/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-lg justify-around px-2 py-3">
        {links.map(({ href, label }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`min-w-[4rem] text-center text-sm transition-colors ${
                active ? "text-coral font-medium" : "text-cyan/60 hover:text-cyan"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
