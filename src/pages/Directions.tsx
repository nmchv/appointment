import { Link } from "react-router-dom";
import { MapPin, Clock, Wallet, Monitor } from "lucide-react";
import { useData } from "@/hooks/useData";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";

export function Directions() {
  const { data, loading, error } = useData("appointment_directions", {
    filters: [["is_published", "eq", true]],
    order: { column: "order_index" },
  });

  if (loading) {
    return (
      <section className="py-24">
        <Container>
          <div className="flex gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 w-full animate-pulse rounded-2xl bg-brand-surface" />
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
          <div className="text-center py-12 text-brand-textMuted">
            Ошибка загрузки направлений: {error}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-24">
      <Container>
        <SectionTitle
          title="Направления преподавания"
          description="Подробная информация об образовательных направлениях, формате и стоимости занятий."
        />
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {(data || []).map((d) => (
            <DirectionCard key={d.id} d={d} />
          ))}
          {(data || []).length === 0 && (
            <div className="col-span-3 text-center py-20 text-brand-textMuted">
              Направления не найдены.
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

function DirectionCard({ d }: { d: any }) {
  return (
    <Card className="hover:border-brand-blue/50 transition-border group">
      <div className="h-48 rounded-xl border border-brand-border bg-brand-surface mb-4 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-brand-border border flex items-center justify-center text-brand-textMuted group-hover:bg-brand-blue group-hover:text-brand-bg transition-colors">
          <MapPin className="w-8 h-8" />
        </div>
      </div>
      <h3 className="text-xl font-semibold text-brand-text mb-2">{d.title}</h3>
      <p className="text-sm text-brand-textMuted mb-4 line-clamp-3">
        {d.short_description || d.description}
      </p>
      <div className="grid grid-cols-3 gap-2 mb-6 text-xs text-brand-textMuted">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {d.duration_minutes} мин
        </div>
        <div className="flex items-center gap-1">
          <Wallet className="w-3 h-3" />
          {d.price} {d.currency}
        </div>
        <div className="flex items-center gap-1">
          <Monitor className="w-3 h-3" />
          {d.format}
        </div>
      </div>
      <Link to={`/directions/${d.id}`} className="text-brand-blue text-sm font-medium hover:underline">
        Подробнее
      </Link>
    </Card>
  );
}