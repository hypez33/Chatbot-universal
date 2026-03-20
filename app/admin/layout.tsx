import type { Route } from "next";
import Link from "next/link";
import { BarChart3, BookText, Bot, CalendarDays, Logs, MessageSquare, Users } from "lucide-react";

const navItems = [
  { href: "/admin" as Route, label: "Overview", icon: BarChart3 },
  { href: "/admin/bots" as Route, label: "Bots", icon: Bot },
  { href: "/admin/knowledge" as Route, label: "Knowledge", icon: BookText },
  { href: "/admin/leads" as Route, label: "Leads", icon: Users },
  { href: "/admin/appointments" as Route, label: "Appointments", icon: CalendarDays },
  { href: "/admin/conversations" as Route, label: "Conversations", icon: MessageSquare },
  { href: "/admin/tools" as Route, label: "Tool Logs", icon: Logs },
];

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="mx-auto grid min-h-screen max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
        <div className="mb-6 space-y-2 px-2">
          <p className="text-xs uppercase tracking-[0.24em] text-sky-100/70">Internal</p>
          <h2 className="font-[family:var(--font-display)] text-2xl font-semibold text-white">
            Chat Admin
          </h2>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/8 hover:text-white"
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="space-y-6">{children}</div>
    </div>
  );
}
