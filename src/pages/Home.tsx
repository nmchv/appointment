import { Link } from "react-router-dom";
import {
  Calendar,
  GraduationCap,
  Users,
  Star,
  ArrowRight,
  Monitor,
} from "lucide-react";
import { useData, useSetting } from "@/hooks/useData";
import { Button, LinkButton } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Container, SectionTitle } from "@/components/ui/container";
import { Badge } from "@/components/ui/container";

export function Home() {
  const { data: directions, loading: dirLoading } = useData(
    "appointment_directions",
    { filters: [["is_published", "eq", true]], order: { column: "order_index" } }
  );
  const { data: services, loading: svcLoading } = useData(
    "appointment_services",
    { filters: [["is_published", "eq", true]], order: { column: "order_index" } }
  );
  const { data: reviews, loading: revLoading } = useData(
    "appointment_reviews",
    {
      filters: [["is_published", "eq", true]],
      order: { column: "order_index" },
      limit: 3,
    }
  );
  const { data: faq, loading: faqLoading } = useData(
    "appointment_faq",
    {
      filters: [["is_published", "eq", true]],
      order: { column: "order_index" },
      limit: 3,
    }
  );
  const { data: events, loading: evLoading } = useData(
    "appointment_events",
    {
      filters: [["is_published", "eq", true]],
      order: { column: "event_date" },
      limit: 3,
    }
  );
  const { value: term, loading: termLoading } = useSetting("term_of_the_day");
  const { value: welcome } = useSetting("welcome_block");
  const { value: teacher } = useSetting("teacher_info");

  return (
    <div className="min-h-screen">
      {/* 4.1 Welcome block */}
      <section className="px-4 pt-16 pb-24 md:pt-24 md:pb-32">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-balance mb-6">
              {(welcome as any)?.title ||
                "Индивидуальные занятия по географии"}
            </h1>
            <p className="text-brand-textMuted text-lg md:text-xl mb-8 leading-relaxed">
              {(welcome as any)?.subtitle ||
                "Помогаю ученикам глубже понять географию, подготовиться к экзаменам и полюбить предмет."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <LinkButton
                to="/schedule"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Calendar className="w-5 h-5 mr-2" /> Записаться на занятие
              </LinkButton>
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto outline"
              >
                <Link to="/about">О преподавателе</Link>
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* 4.2 Teacher info */}
      <section className="py-16 border-y border-brand-border">
        <Container>
          <div className="grid md:grid-cols-12 gap-12 items-start">
            <div className="md:col-span-4">
              <div className="relative">
                <img
                  src={(teacher as any)?.image_url || "https://ui-avatars.com/api/?name=Teacher&background=5b8def&color=fff"}
                  alt="Преподаватель"
                  className="w-full h-64 md:h-80 rounded-2xl object-cover border border-brand-border bg-brand-surface"
                />
              </div>
            </div>
            <div className="md:col-span-8 space-y-6">
              <h2 className="text-3xl font-bold tracking-tight">
                {(teacher as any)?.name || "О преподавателе"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-brand-textMuted">
                <div className="flex items-start gap-2">
                  <GraduationCap className="w-4 h-4 mt-0.5" />
                  <span>
                    <strong>Образование:</strong>{" "}
                    {(teacher as any)?.education || "Высшее педагогическое образование"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 mt-0.5" />
                  <span>
                    <strong>Опыт:</strong>{" "}
                    {(teacher as any)?.experience || "Более 5 лет педагогической деятельности"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Star className="w-4 h-4 mt-0.5" />
                  <span>
                    <strong>Специализация:</strong>{" "}
                    {(teacher as any)?.specialization || "География, подготовка к экзаменам"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Monitor className="w-4 h-4 mt-0.5" />
                  <span>
                    <strong>Цифровые инструменты:</strong>{" "}
                    {(teacher as any)?.digital_tools ||
                      "Интерактивные карты, GeoTrainer, онлайн-тесты"}
                  </span>
                </div>
              </div>
              <div className="pt-4 text-brand-textMuted leading-relaxed">
                {(teacher as any)?.approach ||
                  "Индивидуальный подход к каждому ученику, акцент на понимание, а не заучивание,regular обратная связь с родителями."}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4.3 Directions */}
      {dirLoading ? (
        <section className="py-16">
          <Container>
            <div className="animate-pulse rounded-xl bg-brand-surface h-96" />
          </Container>
        </section>
      ) : (
        <section className="py-16">
          <Container>
            <SectionTitle
              title="Направления преподавания"
              description="Основные образовательные направления, которые я преподаю."
            />
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(directions || []).map((d) => (
                <Card key={d.id} className="hover:border-brand-blue/50 transition-border group">
                  <CardHeader>
                    <CardTitle>{d.title}</CardTitle>
                    <p className="text-sm text-brand-textMuted line-clamp-2">
                      {d.short_description || d.description}
                    </p>
                    <Badge
                      className="mt-3"
                      variant={d.price > 0 ? "success" : "muted"}
                    >
                      от {d.price} {d.currency} / занятие
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-brand-textMuted mb-4">
                      {d.audience || "Для всех возрастов"}
                    </p>
                    <Link
                      to={`/directions/${d.id}`}
                      className="flex items-center gap-1.5 text-brand-blue text-sm font-medium hover:underline"
                    >
                      Подробнее <ArrowRight className="w-3 h-3" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-8 text-center">
              <LinkButton to="/directions">Все направления</LinkButton>
            </div>
          </Container>
        </section>
      )}

      {/* 4.4 Booking block */}
      <section className="py-16 border-y border-brand-border bg-brand-surface">
        <Container>
          <div className="mx-auto max-w-2xl text-center rounded-2xl p-8 md:p-12 border border-brand-border bg-brand-bg">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Готовы начать занятия?
            </h2>
            <p className="text-brand-textMuted mb-8">
              Выберите свободное время в расписании и свяжитесь со мной удобным
              способом.
            </p>
            <LinkButton to="/schedule" size="lg">
              <Calendar className="w-5 h-5 mr-2" /> Перейти к календарю
            </LinkButton>
          </div>
        </Container>
      </section>

      {/* 4.5 Services */}
      {svcLoading ? null : (
        <section className="py-16">
          <Container>
            <SectionTitle
              title="Образовательные сервисы"
              description="Цифровые инструменты, которые я использую в образовательном процессе."
            />
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {(services || []).map((s) => (
                <Card
                  key={s.id}
                  className="p-4 text-center hover:border-brand-blue/50 transition-border group cursor-pointer"
                  onClick={() => window.open(s.url, "_blank")}
                >
                  <div
                    className="mx-auto w-12 h-12 rounded-lg border border-brand-border bg-brand-surface flex items-center justify-center mb-3 text-brand-blue group-hover:text-brand-bg group-hover:bg-brand-blue transition-colors"
                  >
                    <Monitor className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-sm">{s.title}</CardTitle>
                </Card>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* 4.6 Notifications */}
      {evLoading ? null : (
        <section className="py-16 border-y border-brand-border">
          <Container>
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <div>
                <h2 className="text-2xl font-bold mb-6">Центр уведомлений</h2>
                <p className="text-brand-textMuted mb-6">
                  Актуальные географические олимпиады и конкурсы.
                </p>
                <div className="space-y-3">
                  {(events || []).map((e) => (
                    <Card key={e.id} className="p-4 cursor-pointer">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-semibold text-brand-blue">{e.status}</span>
                        <Badge variant="muted" className="text-xs">
                          {new Date(e.event_date).toLocaleDateString("ru-RU")}
                        </Badge>
                      </div>
                      <h3 className="text-sm font-semibold text-brand-text mb-1">
                        {e.title}
                      </h3>
                      <p className="text-xs text-brand-textMuted line-clamp-2">
                        {e.description}
                      </p>
                    </Card>
                  ))}
                </div>
                <LinkButton to="/notifications">Все события</LinkButton>
              </div>

              <div className="rounded-xl border border-brand-border bg-brand-surface p-6">
                <h3 className="text-sm font-semibold text-brand-text uppercase tracking-wider mb-3">
                  Географический термин дня
                </h3>
                {termLoading ? (
                  <div className="h-8 animate-pulse rounded bg-brand-surface" />
                ) : (
                  <>
                    <h4 className="text-lg font-bold text-brand-text mb-1">
                      {(term as any)?.term || "Термин"}
                    </h4>
                    <p className="text-sm text-brand-textMuted mb-3">
                      {(term as any)?.definition || "Определение термина будет доступно в ближайшее время."}
                    </p>
                    {(term as any)?.category && (
                      <p className="text-xs text-brand-textDim">
                        Категория: {(term as any)?.category}
                      </p>
                    )}
                    {(term as any)?.wiki_url && (
                      <a
                        href={(term as any).wiki_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-blue hover:underline"
                      >
                        Читать в Wiki ↗
                      </a>
                    )}
                  </>
                )}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* 4.7 Reviews */}
      {revLoading ? null : (
        <section className="py-16">
          <Container>
            <SectionTitle
              title="Отзывы учеников"
              description="Что говорят мои ученики и их родители."
            />
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {(reviews || []).map((r) => (
                <Card key={r.id} className="p-6">
                  <p className="text-brand-textMuted text-sm italic mb-4">
                    "{r.text}"
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-brand-text">{r.author}</span>
                    {r.direction && (
                      <span className="text-xs text-brand-textDim">{r.direction}</span>
                    )}
                  </div>
                  <p className="text-xs text-brand-textDim mt-2">
                    {new Date(r.date).toLocaleDateString("ru-RU")}
                  </p>
                </Card>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* 4.8 FAQ */}
      {faqLoading ? null : (
        <section className="py-16 border-y border-brand-border">
          <Container>
            <SectionTitle
              title="Часто задаваемые вопросы"
              description="Ответы на популярные вопросы об организации занятий."
            />
            <div className="mt-8 space-y-3">
              {(faq || []).map((q) => (
                <Card key={q.id} className="p-4 cursor-pointer hover:border-brand-blue/50 transition-border">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-brand-text">{q.question}</h3>
                    <ArrowRight className="w-4 h-4 text-brand-textMuted" />
                  </div>
                </Card>
              ))}
              <div className="mt-6 text-center">
                <LinkButton to="/faq">Все вопросы</LinkButton>
              </div>
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}
