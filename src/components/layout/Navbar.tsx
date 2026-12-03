import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/about", label: "Обо мне" },
  { href: "/directions", label: "Направления" },
  { href: "/schedule", label: "Расписание" },
  { href: "/services", label: "Сервисы" },
  { href: "/reviews", label: "Отзывы" },
  { href: "/faq", label: "FAQ" },
  { href: "/notifications", label: "Центр уведомлений" },
  { href: "/contact", label: "Контакты" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (href: string) =>
    location.pathname === href ||
    (href !== "/" && location.pathname.startsWith(href));

  return (
    <nav className="sticky top-0 z-50 border-b border-brand-border bg-brand-bg/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center text-brand-bg font-bold text-sm">
              A
            </div>
            <Link
              to="/"
              className="text-xl font-bold tracking-tight text-brand-text"
            >
              Appointment
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "text-brand-blue"
                    : "text-brand-textMuted hover:text-brand-text"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/admin"
              className="text-xs font-medium text-brand-textMuted hover:text-brand-text underline underline-offset-4"
            >
              Администрирование
            </Link>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsOpen((prev) => !prev)}
              className="rounded-lg p-2 text-brand-textMuted hover:text-brand-text"
              aria-label="Открыть меню"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-brand-border bg-brand-bg">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "block rounded-lg px-3 py-2 text-base font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-brand-surface text-brand-text"
                    : "text-brand-textMuted hover:text-brand-text"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-brand-border pt-4">
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="block rounded-lg px-3 py-2 text-xs font-medium text-brand-textMuted hover:text-brand-text underline underline-offset-4"
              >
                Администрирование
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}
