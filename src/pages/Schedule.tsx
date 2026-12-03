import { useState, useCallback, useMemo } from "react";
import { ChevronLeft, ChevronRight, Copy, MessageCircle } from "lucide-react";
import { useData, useSetting } from "@/hooks/useData";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export function Schedule() {
  const [selectedSlot, setSelectedSlot] = useState<{
    date: string;
    day: string;
    start: string;
    end: string;
    duration: number;
  } | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [weekStart, setWeekStart] = useState<string>(getMonday(new Date()));

  const { data: schedule, loading } = useData("appointment_schedule", {
    order: { column: "date" },
  });
  const { value: settings } = useSetting("schedule_settings");

  const workingHours = (settings as any)?.working_hours || {
    start: "09:00",
    end: "20:00",
  };
  const slotDuration = (settings as any)?.slot_duration || 60;
  const timezone = (settings as any)?.timezone || "Europe/Moscow";

  const weekDays = useMemo(() => {
    const days: string[] = [];
    let d = new Date(weekStart + "T00:00:00");
    for (let i = 0; i < 7; i++) {
      days.push(formatDate(d));
      d = addDays(d, 1);
    }
    return days;
  }, [weekStart]);

  const timeSlots = useMemo(() => {
    const slots: string[] = [];
    const [sh, sm] = workingHours.start.split(":").map(Number);
    const [eh, em] = workingHours.end.split(":").map(Number);
    let cur = sh * 60 + sm;
    const end = eh * 60 + em;
    while (cur < end) {
      slots.push(formatTime(cur));
      cur += slotDuration;
    }
    return slots;
  }, [workingHours, slotDuration]);

  const slotFor = useCallback(
    (date: string, start: string) => {
      return (schedule || []).find(
        (s: any) => s.date === date && s.start_time === start
      );
    },
    [schedule]
  );

  const handleSelect = useCallback(
    (date: string, start: string, end: string, duration: number) => {
      const slot = slotFor(date, start);
      if (!slot || slot.status !== "free") return;
      setSelectedSlot({
        date,
        day: DAYS[new Date(date).getDay()],
        start,
        end,
        duration,
      });
      setContactOpen(false);
    },
    [slotFor]
  );

  const handlePrev = () =>
    setWeekStart(formatDate(addDays(new Date(weekStart + "T00:00:00"), -7)));
  const handleNext = () =>
    setWeekStart(formatDate(addDays(new Date(weekStart + "T00:00:00"), 7)));
  const handleToday = () => setWeekStart(getMonday(new Date()));

  const isToday = (date: string) => date === formatDate(new Date());

  return (
    <section className="py-12">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-brand-text mb-2">
              Расписание занятий
            </h1>
            <p className="text-brand-textMuted">
              Часовой пояс: {timezone}. Выберите свободное окно для записи.
            </p>
          </div>
          <div className="flex items-end gap-2">
            <Button variant="outline" size="sm" onClick={handlePrev}>
              <ChevronLeft className="w-4 h-4 mr-2" /> На прошлую неделю
            </Button>
            <Button variant="outline" size="sm" onClick={handleToday}>
              Сегодня
            </Button>
            <Button variant="outline" size="sm" onClick={handleNext}>
              На следующую неделю <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-brand-surface" />
        ) : (
          <>
            <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="w-20 sticky left-0 z-10 bg-brand-surface border-b border-brand-border font-semibold text-brand-text text-xs uppercase tracking-wider px-4 py-3">
                      Время
                    </th>
                    {weekDays.map((date) => (
                      <th
                        key={date}
                        className="sticky top-0 z-20 border-b border-brand-border border-r border-brand-border bg-brand-surface font-semibold text-brand-text text-xs uppercase tracking-wider px-4 py-3 text-center"
                      >
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={`text-brand-textMuted ${
                              isToday(date) ? "text-brand-blue font-bold" : ""
                            }`}
                          >
                            {DAYS[new Date(date).getDay()]}
                          </span>
                          <span className="text-sm">
                            {formatDateShort(new Date(date))}
                          </span>
                          {isToday(date) && (
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-blue" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((start) => {
                    const end = addMinutes(start, slotDuration);
                    return (
                      <tr key={start}>
                        <td className="sticky left-0 z-10 bg-brand-surface border-r border-brand-border border-b border-brand-border font-mono text-xs text-brand-textMuted px-4 py-3">
                          {start}
                        </td>
                        {weekDays.map((date) => {
                          const slot = slotFor(date, start);
                          const status = slot?.status || "unavailable";
                          const isFree = status === "free";
                          const base =
                            "border-b border-brand-border border-r border-brand-border h-12 text-center relative group transition-colors";
                          const cls =
                            base +
                            (isFree
                              ? " bg-brand-blue/5 hover:bg-brand-blue/10 cursor-pointer"
                              : status === "booked"
                              ? " bg-brand-textMuted/10"
                              : "");
                          return (
                            <td
                              key={date}
                              className={cls}
                              onClick={() =>
                                isFree &&
                                handleSelect(
                                  date,
                                  start,
                                  end,
                                  slot?.duration_minutes || slotDuration
                                )
                              }
                            >
                              {isFree && (
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="w-6 h-6 rounded-full bg-brand-blue flex items-center justify-center text-brand-bg text-xs font-bold shadow-lg">
                                    +
                                  </div>
                                </div>
                              )}
                              {!isFree && status === "booked" && (
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-60 transition-opacity">
                                  <div className="w-4 h-4 rounded-full bg-brand-textMuted" />
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-brand-textDim text-center">
              Синий — свободно&nbsp;·&nbsp;приглушённое — занято&nbsp;·&nbsp;пусто — недоступно
            </p>
          </>
        )}

        {selectedSlot && (
          <SlotCard
            slot={selectedSlot}
            onClose={() => setSelectedSlot(null)}
            onContact={() => setContactOpen(true)}
          />
        )}

        {contactOpen && selectedSlot && (
          <ContactChoice
            slot={selectedSlot}
            onClose={() => setContactOpen(false)}
          />
        )}
      </Container>
    </section>
  );
}

function SlotCard({
  slot,
  onClose,
  onContact,
}: {
  slot: { date: string; day: string; start: string; end: string; duration: number };
  onClose: () => void;
  onContact: () => void;
}) {
  return (
    <Card className="max-w-md mx-auto mt-8 shadow-xl animate-fade-in">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-brand-text">Выбрано время</h3>
            <p className="text-sm text-brand-textMuted">
              {slot.day}, {slot.date} • {slot.start}–{slot.end}
            </p>
            <p className="text-xs text-brand-textDim mt-1">
              Продолжительность: {slot.duration} мин
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-brand-textMuted hover:text-brand-text"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-brand-textMuted mb-6">
          Выберите удобный способ связи. Я свяжусь с вами для подтверждения
          записи.
        </p>
        <Button onClick={onContact} className="w-full">
          <MessageCircle className="w-4 h-4 mr-2" /> Связаться для записи
        </Button>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-brand-textDim">
          Выбор времени — заявка на связь. Подтверждение после согласования.
        </div>
      </CardFooter>
    </Card>
  );
}

function ContactChoice({
  slot,
  onClose,
}: {
  slot: { date: string; start: string };
  onClose: () => void;
}) {
  const message = `Здравствуйте! Хотел бы записаться на занятие по географии. Интересует ${slot.date} в ${slot.start}.`;
  const encoded = encodeURIComponent(message);

  return (
    <Card className="max-w-md mx-auto mt-8 shadow-xl animate-fade-in">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-brand-text">Способ связи</h3>
            <p className="text-sm text-brand-textMuted">
              {slot.date} в {slot.start}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-brand-textMuted hover:text-brand-text"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-brand-textMuted mb-6">
          Сообщение будет подготовлено автоматически:
        </p>
        <div className="mb-6 p-3 rounded-lg border border-brand-border bg-brand-bg text-sm text-brand-textMuted break-words">
          {message}
        </div>
        <div className="space-y-3">
          <a
            href={`https://t.me/share/url?text=${encoded}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg border border-brand-border bg-brand-surface text-brand-text hover:bg-brand-surfaceHover transition-colors text-left"
          >
            <MessageCircle className="w-5 h-5 text-brand-blue shrink-0" />
            <span>Telegram</span>
          </a>
          <Button
            onClick={() => {
              navigator.clipboard.writeText(message);
            }}
            className="w-full outline"
          >
            <Copy className="w-4 h-4 mr-2" /> Скопировать сообщение
          </Button>
        </div>
      </CardContent>
      <CardFooter>
        <button
          onClick={onClose}
          className="text-xs text-brand-blue underline underline-offset-4 hover:text-brand-blueHover"
        >
          Вернуться к выбору времени
        </button>
      </CardFooter>
    </Card>
  );
}

function formatDate(d: Date) {
  return d.toISOString().split("T")[0];
}

function formatDateShort(d: Date) {
  return d.getDate() + "." + (d.getMonth() + 1);
}

function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function addMinutes(time: string, mins: number) {
  const [h, m] = time.split(":").map(Number);
  let total = h * 60 + m + mins;
  total = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  return formatTime(total);
}

function addDays(d: Date, n: number) {
  const res = new Date(d);
  res.setDate(res.getDate() + n);
  return res;
}

function getMonday(d: Date) {
  const res = new Date(d);
  const day = res.getDay();
  const diff = res.getDate() - day + (day === 0 ? -6 : 1);
  res.setDate(diff);
  return formatDate(res);
}
