import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useData } from "@/hooks/useData";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";

export function Faq() {
  const { data, loading, error } = useData("appointment_faq", {
    filters: [["is_published", "eq", true]],
    order: { column: "order_index" },
  });

  const [open, setOpen] = useState<string | null>(null);

  if (loading) {
    return (
      <section className="py-24">
        <Container>
          <div className="h-96 animate-pulse rounded-2xl bg-brand-surface" />
        </Container>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-24">
        <Container>
          <div className="text-center py-20 text-brand-textMuted">
            Ошибка загрузка вопросов: {error}
          </div>
        </Container>
      </section>
    );
  }

  const categories = Array.from(new Set((data || []).map((q) => q.category)));

  return (
    <section className="py-24">
      <Container>
        <SectionTitle
          title="Часто задаваемые вопросы"
          description="Ответы на популярные вопросы об организации занятий."
        />
        <div className="mt-8 space-y-6">
          {categories.map((category) => (
            <div key={category}>
              <h3 className="text-lg font-semibold text-brand-text mb-4">
                {category}
              </h3>
              <div className="space-y-2">
                {(data || [])
                  .filter((q) => q.category === category)
                  .map((q) => (
                    <FaqItem
                      key={q.id}
                      q={q}
                      isOpen={open === q.id}
                      onToggle={() =>
                        setOpen(open === q.id ? null : q.id)
                      }
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function FaqItem({
  q,
  isOpen,
  onToggle,
}: {
  q: any;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <Card
      className="overflow-hidden hover:border-brand-blue/50 transition-border group"
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onToggle();
      }}
    >
      <div className="p-4 flex justify-between items-center">
        <h4 className="text-brand-text font-semibold text-sm">{q.question}</h4>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>
      {isOpen && (
        <div className="border-t border-brand-border bg-brand-surface/50 px-4 pb-4 text-brand-textMuted text-sm leading-relaxed">
          {q.answer}
        </div>
      )}
    </Card>
  );
}
