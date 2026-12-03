import { Star } from "lucide-react";
import { useData, useSetting } from "@/hooks/useData";
import { Card } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";
import { Badge } from "@/components/ui/container";

const statusLabels: Record<string, string> = {
  registration_upcoming: "Предстоящая регистрация",
  registration_open: "Регистрация открыта",
  registration_closed: "Регистрация закрыта",
  finished: "Мероприятие завершено",
};

const statusVariants: Record<string, string> = {
  registration_upcoming: "default",
  registration_open: "success",
  registration_closed: "warning",
  finished: "danger",
};

export function Notifications() {
  const { data: events, loading, error } = useData("appointment_events", {
    filters: [["is_published", "eq", true]],
    order: { column: "event_date" },
  });
  const { value: term, loading: termLoading } = useSetting("term_of_the_day");

  if (loading || termLoading) {
    return (
      <section className="py-24">
        <Container>
          <div className="flex gap-4">
            <div className="h-64 w-full animate-pulse rounded-2xl bg-brand-surface" />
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
            Ошибка загрузки событий: {error}
          </div>
        </Container>
      </section>
    );
  }

  const upcoming = (events || []).filter(
    (e) => new Date(e.event_date) >= new Date()
  );

  return (
    <section className="py-24">
      <Container>
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="lg:w-2/3 space-y-8">
            <SectionTitle
              title="Календарь географических олимпиад"
              description="Расписание предстоящих географических олимпиад и конкурсов."
            />
            <div className="grid md:grid-cols-2 gap-6">
              {(upcoming || []).map((e) => (
                <EventCard key={e.id} e={e} />
              ))}
              {(upcoming || []).length === 0 && (
                <div className="col-span-2 text-center py-20 text-brand-textMuted">
                  Ближайших мероприятий нет.
                </div>
              )}
            </div>
          </div>

          <div className="lg:w-1/3">
            <TermCard term={term} loading={termLoading} />
          </div>
        </div>
      </Container>
    </section>
  );
}

function EventCard({ e }: { e: any }) {
  return (
    <Card className="p-5">
      <div className="flex justify-between items-start mb-3">
        <Badge
          variant={
            statusVariants[e.status as keyof typeof statusVariants] || "default"
          }
          className="text-xs"
        >
          {statusLabels[e.status] || e.status}
        </Badge>
        <span className="text-xs font-mono text-brand-textMuted">
          {new Date(e.event_date).toLocaleDateString("ru-RU")}
        </span>
      </div>
      <h3 className="text-base font-semibold text-brand-text mb-2">
        {e.title}
      </h3>
      <p className="text-sm text-brand-textMuted mb-4 line-clamp-2">
        {e.description}
      </p>
      <div className="space-y-1 text-xs text-brand-textMuted">
        {e.audience && <div>Aудитория: {e.audience}</div>}
        {e.age_limit && <div>Возраст: {e.age_limit}</div>}
        {e.registration_end && (
          <div>Регистрация до: {new Date(e.registration_end).toLocaleDateString("ru-RU")}</div>
        )}
      </div>
      {e.url && (
        <a
          href={e.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-brand-blue text-xs font-medium hover:underline"
        >
          Подробнее <span>→</span>
        </a>
      )}
    </Card>
  );
}

function TermCard({
  term,
  loading,
}: {
  term: any;
  loading: boolean;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Star className="w-5 h-5 text-brand-blue" />
        <h3 className="font-semibold text-brand-text">Географический термин дня</h3>
      </div>
      {loading ? (
        <div className="h-32 animate-pulse rounded-xl bg-brand-surface flex items-center justify-center">
          <span className="text-brand-textMuted text-sm">Загрузка...</span>
        </div>
      ) : term ? (
        <>
          <h4 className="text-lg font-bold text-brand-text mb-2">
            {term.term}
          </h4>
          <p className="text-brand-textMuted text-sm mb-3 leading-relaxed">
            {term.definition}
          </p>
          {term.category && (
            <p className="text-xs text-brand-textDim mb-4">
              Категория: {term.category}
            </p>
          )}
          {term.wiki_url && (
            <a
              href={term.wiki_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-brand-blue hover:underline flex items-center gap-1"
            >
              Читать в Wiki <span>→</span>
            </a>
          )}
        </>
      ) : (
        <div className="h-32 flex items-center justify-center">
          <span className="text-brand-textMuted text-sm">
            Термин будет доступен в ближайшее время.
          </span>
        </div>
      )}
    </Card>
  );
}
