import { Link } from "react-router-dom";
import { Mail, Send, Phone, MessageCircle } from "lucide-react";
import { useSetting } from "@/hooks/useData";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";

export function Contact() {
  const { value: contacts } = useSetting("contacts");
  const { value: socials } = useSetting("socials");

  const c = (contacts as any) || {};
  const email = c.email || "info@nmchv.ru";
  const telegram = c.telegram || "";
  const phone = c.phone || "";

  const s = (socials as any) || {};
  const socialLinks = s.links || [];

  return (
    <section className="py-24">
      <Container>
        <SectionTitle
          title="Обратная связь"
          description="Задайте вопрос, оставьте отзыв или напишите мне напрямую."
        />
        <div className="mt-8 grid md:grid-cols-3 gap-8">
          {/* Ask question */}
          <Card className="p-6 h-full flex flex-col">
            <div className="w-12 h-12 rounded-lg border border-brand-border bg-brand-surface flex items-center justify-center mb-4 text-brand-blue">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-brand-text mb-2">
              Задать вопрос
            </h3>
            <p className="text-brand-textMuted text-sm mb-6">
              Отправьте вопрос через форму обратной связи на сайте
              forms.nmchv.ru.
            </p>
            <LinkButton
              to="https://forms.nmchv.ru"
              external
            >
              <Send className="w-4 h-4 mr-2" /> Перейти к форме
            </LinkButton>
          </Card>

          {/* Leave review */}
          <Card className="p-6 h-full flex flex-col">
            <div className="w-12 h-12 rounded-lg border border-brand-border bg-brand-surface flex items-center justify-center mb-4 text-brand-blue">
              <StarIcon className="w-6 h-6 text-yellow-400" />
            </div>
            <h3 className="text-lg font-semibold text-brand-text mb-2">
              Оставить отзыв
            </h3>
            <p className="text-brand-textMuted text-sm mb-6">
              Поделитесь впечатлениями о занятиях. Отзыв появится на сайте после
              проверки администратором.
            </p>
            <LinkButton
              to="https://forms.nmchv.ru"
              external
            >
              <Send className="w-4 h-4 mr-2" /> Оставить отзыв
            </LinkButton>
          </Card>

          {/* Email */}
          <Card className="p-6 h-full flex flex-col">
            <div className="w-12 h-12 rounded-lg border border-brand-border bg-brand-surface flex items-center justify-center mb-4 text-brand-blue">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-brand-text mb-2">
              Написать на электронную почту
            </h3>
            <p className="text-brand-textMuted text-sm mb-4">
              Адрес задаётся администратором в панели управления.
            </p>
            <a
              href={`mailto:${email}`}
              className="text-brand-blue text-sm font-medium hover:underline break-all"
            >
              {email}
            </a>
          </Card>
        </div>

        <div className="mt-12">
          <h3 className="text-lg font-semibold text-brand-text mb-6">
            Социальные сети
          </h3>
          <div className="flex gap-3">
            {telegram && (
              <a
                href={`https://t.me/${telegram.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-3 rounded-xl border border-brand-border bg-brand-surface text-brand-text hover:bg-brand-surfaceHover transition-colors"
              >
                <span className="text-brand-blue">t.me</span>
                <span className="text-sm">{telegram}</span>
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-3 px-5 py-3 rounded-xl border border-brand-border bg-brand-surface text-brand-text hover:bg-brand-surfaceHover transition-colors"
              >
                <Phone className="w-5 h-5 text-brand-blue shrink-0" />
                <span className="text-sm">{phone}</span>
              </a>
            )}
            {socialLinks.length > 0 && (
              <div className="flex gap-2">
                {socialLinks.map((link: any, i: number) => (
                  <a
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg border border-brand-border bg-brand-surface flex items-center justify-center text-brand-textMuted hover:text-brand-text hover:bg-brand-surfaceHover transition-colors"
                  >
                    <span className="text-sm">{link.icon || "s"}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );
}

function LinkButton({
  to,
  children,
  external = false,
}: {
  to: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const Comp = external ? "a" : Link;
  const props: any = external ? { href: to, target: "_blank", rel: "noopener noreferrer" } : { to };
  return (
    <Comp
      {...props}
      className="inline-flex items-center gap-2 text-brand-blue text-sm font-medium hover:underline transition-colors"
    >
      {children}
    </Comp>
  );
}
