import { Link, useParams } from "react-router-dom";
import { useData } from "@/hooks/useData";
import { LinkButton } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export function DirectionDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useData("appointment_directions", {
    filters: [["id", "eq", id ?? ""]],
    limit: 1,
  });

  if (loading) {
    return (
      <section className="py-24">
        <Container>
          <div className="h-96 animate-pulse rounded-2xl bg-brand-surface" />
        </Container>
      </section>
    );
  }

  if (error || !(data || []).length) {
    return (
      <section className="py-24">
        <Container>
          <div className="text-center py-20 text-brand-textMuted">
            Направление не найдено.
          </div>
        </Container>
      </section>
    );
  }

  const d = data![0];
  const topics = (d.topics || []).filter(Boolean);
  const goals = (d.goals || []).filter(Boolean);
  const materials = (d.materials || []).filter(Boolean);

  return (
    <section className="py-24">
      <Container>
        <nav className="mb-8">
          <Link to="/directions" className="text-brand-textMuted text-sm hover:text-brand-text transition-colors">
            ← Назад к направлениям
          </Link>
        </nav>
        <h1 className="text-3xl md:text-4xl font-bold text-brand-text mb-6">
          {d.title}
        </h1>
        <p className="text-brand-textMuted text-lg mb-8 leading-relaxed">
          {d.short_description || d.description}
        </p>

        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-8 space-y-8">
            <div className="border-t border-brand-border pt-8">
              <h2 className="text-xl font-semibold text-brand-text mb-4">
                Описание
              </h2>
              <p className="text-brand-textMuted leading-relaxed">
                {d.description}
              </p>
            </div>

            <div className="border-t border-brand-border pt-8">
              <h2 className="text-xl font-semibold text-brand-text mb-4">
                Целевая аудитория
              </h2>
              <p className="text-brand-textMuted leading-relaxed">
                {d.audience || "Не указано"}
              </p>
            </div>

            {topics.length && (
              <div className="border-t border-brand-border pt-8">
                <h2 className="text-xl font-semibold text-brand-text mb-4">
                  Изучаемые темы
                </h2>
                <ul className="list-disc list-inside space-y-2 text-brand-textMuted leading-relaxed">
                  {topics.map((t: string, i: number) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            {goals.length && (
              <div className="border-t border-brand-border pt-8">
                <h2 className="text-xl font-semibold text-brand-text mb-4">
                  Цели обучения
                </h2>
                <ul className="list-disc list-inside space-y-2 text-brand-textMuted leading-relaxed">
                  {goals.map((g: string, i: number) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            )}

            {materials.length && (
              <div className="border-t border-brand-border pt-8">
                <h2 className="text-xl font-semibold text-brand-text mb-4">
                  Материалы и сервисы
                </h2>
                <ul className="list-disc list-inside space-y-2 text-brand-textMuted leading-relaxed">
                  {materials.map((m: string, i: number) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="md:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-2xl font-bold text-brand-text">
                    {d.price || 0}
                  </span>
                  <span className="text-brand-textMuted">{d.currency}</span>
                  <span className="text-xs text-brand-textDim">/ занятие</span>
                </div>
                <h3 className="text-sm font-semibold text-brand-textMuted uppercase tracking-wider">
                  Стоимость
                </h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-brand-textMuted mb-4">
                  Продолжительность: {d.duration_minutes} мин
                </p>
                <p className="text-sm text-brand-textMuted mb-4">
                  Формат: {d.format || "Не указан"}
                </p>
                {d.booking_link && (
                  <LinkButton to={d.booking_link}>
                    Записаться на это направление
                  </LinkButton>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="text-sm font-semibold text-brand-textMuted uppercase tracking-wider">
                  Диагностика
                </h3>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-brand-textMuted mb-3">
                  Пройдите бесплатную диагностику, чтобы определить уровень.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}
