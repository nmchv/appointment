import { ExternalLink } from "lucide-react";
import { useData } from "@/hooks/useData";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";

export function Services() {
  const { data, loading, error } = useData("appointment_services", {
    filters: [["is_published", "eq", true]],
    order: { column: "order_index" },
  });

  if (loading) {
    return (
      <section className="py-24">
        <Container>
          <div className="flex gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-64 h-40 animate-pulse rounded-xl bg-brand-surface" />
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
            Ошибка загрузки сервисов: {error}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-24">
      <Container>
        <SectionTitle
          title="Образовательные сервисы"
          description="Цифровые инструменты, которые я использую в образовательном процессе."
        />
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {(data || []).map((s) => (
            <ServiceCard key={s.id} s={s} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function ServiceCard({ s }: { s: any }) {
  return (
    <Card className="p-6 hover:border-brand-blue/50 transition-border group">
      <div className="mx-auto w-14 h-14 rounded-xl border border-brand-border bg-brand-surface flex items-center justify-center mb-4 text-brand-blue group-hover:bg-brand-blue group-hover:text-brand-bg transition-colors">
        <ExternalLink className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-semibold text-brand-text mb-2">
        {s.title}
      </h3>
      <p className="text-sm text-brand-textMuted mb-6 line-clamp-3">
        {s.description}
      </p>
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-brand-blue text-sm font-medium hover:underline transition-colors"
      >
        Перейти на сайт <ExternalLink className="w-4 h-4" />
      </a>
    </Card>
  );
}
