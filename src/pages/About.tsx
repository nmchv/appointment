import { Link } from "react-router-dom";
import { GraduationCap, Users, Star, Monitor } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";
import { useSetting } from "@/hooks/useData";

export function About() {
  const { value: teacher, loading } = useSetting("teacher_info");

  if (loading) {
    return (
      <section className="py-24">
        <Container>
          <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />
        </Container>
      </section>
    );
  }

  const t = (teacher as any) || {};

  return (
    <section className="py-24">
      <Container>
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <div className="relative">
              <img
                src={t.image_url || "https://ui-avatars.com/api/?name=Teacher&background=5b8def&color=fff"}
                alt="Преподаватель"
                className="w-full rounded-2xl object-cover border border-brand-border bg-brand-surface shadow-lg"
              />
              <div className="absolute -bottom-6 -left-6 flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-border bg-brand-surface shadow-xl">
                <GraduationCap className="w-5 h-5 text-brand-blue" />
                <span className="text-sm font-semibold text-brand-text">
                  {t.name || "Преподаватель"}
                </span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-8 space-y-8">
            <SectionTitle title="Обо мне" />
            <p className="text-brand-textMuted leading-relaxed text-lg">
              {t.bio || "Педагог с опытом работы, индивидуальный подход к каждому ученику."}
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <InfoItem icon={GraduationCap} title="Образование">
                {t.education || "Высшее педагогическое образование"}
              </InfoItem>
              <InfoItem icon={Users} title="Педагогический опыт">
                {t.experience || "Более 5 лет"}
              </InfoItem>
              <InfoItem icon={Star} title="Специализация">
                {t.specialization || "География, подготовка к экзаменам"}
              </InfoItem>
              <InfoItem icon={Monitor} title="Цифровые инструменты">
                {t.digital_tools || "Интерактивные карты, GeoTrainer, онлайн-тесты"}
              </InfoItem>
            </div>

            <div className="pt-4 border-t border-brand-border space-y-4">
              <h3 className="text-lg font-semibold text-brand-text">
                Подход к обучению
              </h3>
              <p className="text-brand-textMuted leading-relaxed">
                {t.approach ||
                  "Индивидуальный подход, акцент на понимание материала, регулярная обратная связь с родителями, использование современных цифровых образовательных сервисов."}
              </p>
            </div>

            <div className="pt-4 border-t border-brand-border space-y-4">
              <h3 className="text-lg font-semibold text-brand-text">
                Формат занятий
              </h3>
              <p className="text-brand-textMuted leading-relaxed">
                {t.format_description ||
                  "Занятия проводятся индивидуально или в мини-группах, очно и дистанционно. Продолжительность одного занятия — от 60 минут."}
              </p>
            </div>

            <div className="pt-4">
              <LinkButton to="/directions">Перейти к направлениям</LinkButton>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function InfoItem({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3 mb-2">
        <div className="w-5 h-5 mt-0.5 shrink-0 text-brand-blue">
          <Icon />
        </div>
        <h4 className="font-semibold text-brand-text text-sm">{title}</h4>
      </div>
      <p className="text-sm text-brand-textMuted leading-relaxed">{children}</p>
    </Card>
  );
}

function LinkButton({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 text-brand-blue text-sm font-medium hover:underline transition-colors">
      {children}
    </Link>
  );
}
