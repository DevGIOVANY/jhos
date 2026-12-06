"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ImageIcon, LayoutDashboard, Settings2, Archive } from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/dias", label: "Días y contenido", icon: CalendarDays },
  { href: "/admin/calendario", label: "Calendario", icon: Settings2 },
  { href: "/admin/media", label: "Biblioteca", icon: ImageIcon },
  { href: "/admin/backup", label: "Respaldo", icon: Archive },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Panel de administración" className="flex gap-1 overflow-x-auto lg:flex-col">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition",
              active
                ? "border border-lavender/25 bg-white/[0.07] text-white"
                : "border border-transparent text-lavender/55 hover:bg-white/[0.04] hover:text-lavender",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
