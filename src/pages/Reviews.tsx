import { Link } from "react-router-dom";
import { useData } from "@/hooks/useData";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";

export function Reviews() {
  const { data, loading, error } = useData("appointment_reviews", {
    filters: [["is_published", "eq", true]],
    order: { column: "order_index" },
  });

  if (loading) {
    return (
      <section className="py-24">
        <Container>
          <div className="flex gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-64 h-64 animate-pulse rounded-2xl bg-brand-surface" />
            ))}
          </div>
        </Container>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-24">
        <Container>
          <div className="text-center py-20 text-brand-textMuted">
            Ошибка загрузки отзывов: {error}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-24">
      <Container>
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <SectionTitle
            title="Отзывы учеников"
            description="Мнения учеников и их родителей о занятиях."
          />
          <Link to="/contact" className="text-brand-blue text-sm font-medium hover:underline">
            Оставить отзыв через форму ↗
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(data || []).map((r) => (
            <ReviewCard key={r.id} r={r} />
          ))}
          {(data || []).length === 0 && (
            <div className="col-span-3 text-center py-20 text-brand-textMuted">
              Отзывов пока нет.
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

function ReviewCard({ r }: { r: any }) {
  const rating = r.rating || 5;
  const stars = "★".repeat(rating) + "☆".repeat(5 - rating);

  return (
    <Card className="p-6 flex flex-col">
      <div className="flex items-baseline gap-1 mb-3 text-yellow-400 text-sm">
        {stars}
      </div>
      <p className="text-brand-textMuted text-sm leading-relaxed mb-4">
        "{r.text}"
      </p>
      <div className="mt-auto pt-4 border-t border-brand-border flex items-baseline gap-2">
        <span className="font-semibold text-brand-text">{r.author}</span>
        {r.direction && (
          <span className="text-xs text-brand-textMuted">{r.direction}</span>
        )}
      </div>
      <div className="flex items-baseline gap-2 mt-1">
        {r.result && (
          <span className="text-xs text-brand-textDim">Результат: {r.result}</span>
        )}
        <span className="text-xs text-brand-textDim ml-auto">
          {new Date(r.date).toLocaleDateString("ru-RU")}
        </span>
      </div>
    </Card>
  );
}
