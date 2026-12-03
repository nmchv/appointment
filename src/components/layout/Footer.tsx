import { Link } from "react-router-dom";
import { Mail, ExternalLink } from "lucide-react";
import { useSetting } from "@/hooks/useData";

const footerNav = [
  { href: "/", label: "Главная" },
  { href: "/about", label: "Обо мне" },
  { href: "/directions", label: "Направления" },
  { href: "/schedule", label: "Расписание" },
  { href: "/reviews", label: "Отзывы" },
  { href: "/faq", label: "FAQ" },
];

const services = [
  { label: "nmchv.ru", href: "https://nmchv.ru" },
  { label: "GeoTrainer", href: "https://geotrainer.nmchv.ru" },
  { label: "Личный кабинет", href: "https://login.nmchv.ru" },
  { label: "Wiki", href: "https://wiki.nmchv.ru" },
  { label: "Формы обратной связи", href: "https://forms.nmchv.ru" },
];

export function Footer() {
  const { value: contacts } = useSetting("contacts");
  const { value: socials } = useSetting("socials");

  const email = (contacts as any)?.email || "info@nmchv.ru";
  const telegram = (contacts as any)?.telegram || "";
  const socialLinks = (socials as any)?.links || [];

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-border bg-brand-bg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pt-12 md:pt-16 pb-8 md:pb-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-brand-textMuted text-sm leading-relaxed max-w-xs">
              Персональная платформа записи на занятия. Презентация преподавателя,
              расписание, dirección и обратная связь.
            </p>
          </div>

          <div>
            <h3 className="text-brand-text font-semibold mb-4">Навигация</h3>
            <ul className="space-y-2">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="text-brand-textMuted hover:text-brand-text transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-brand-text font-semibold mb-4">Сервисы nmchv</h3>
            <ul className="space-y-2">
              {services.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-brand-textMuted hover:text-brand-text transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-brand-text font-semibold mb-4">Контакты</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-brand-textMuted" />
                <a
                  href={`mailto:${email}`}
                  className="text-brand-textMuted hover:text-brand-text transition-colors underline underline-offset-4"
                >
                  {email}
                </a>
              </li>
              {telegram && (
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 text-brand-textMuted">tg</span>
                  <a
                    href={`https://t.me/${telegram.replace(/^@/, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-textMuted hover:text-brand-text transition-colors underline underline-offset-4"
                  >
                    {telegram}
                  </a>
                </li>
              )}
              {socialLinks.length > 0 && (
                <div className="flex gap-3 mt-2">
                  {socialLinks.map((link: any, i: number) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-lg border border-brand-border bg-brand-surface flex items-center justify-center text-brand-textMuted hover:text-brand-text hover:bg-brand-surfaceHover transition-colors"
                    >
                      <span className="text-sm">{link.icon || "s"}</span>
                    </a>
                  ))}
                </div>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 md:mt-16 pt-8 border-t border-brand-border flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-brand-textDim">
          <p>
            © {year} Appointment — образовательный проект экосистемы nmchv.
          </p>
          <div className="flex items-center gap-1 text-brand-textMuted underline underline-offset-4 hover:text-brand-text transition-colors">
            <span>Администрирование</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
