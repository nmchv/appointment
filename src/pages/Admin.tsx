import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  LogIn,
  Users,
  Calendar,
  Settings,
  FileText,
  BarChart3,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/container";
import { dbInsert, dbUpdate, dbDelete, dbUpsertSettings } from "@/lib/db";
import { useData, useSetting } from "@/hooks/useData";
import type { Database } from "@/lib/supabase";

type Direction = Database["public"]["Tables"]["appointment_directions"]["Row"];

const tabs = [
  { key: "dashboard", label: "Главная", icon: LayoutDashboard },
  { key: "directions", label: "Направления", icon: FileText },
  { key: "schedule", label: "Расписание", icon: Calendar },
  { key: "services", label: "Сервисы", icon: BarChart3 },
  { key: "reviews", label: "Отзывы", icon: Users },
  { key: "faq", label: "FAQ", icon: FileText },
  { key: "events", label: "Мероприятия", icon: Calendar },
  { key: "terms", label: "Термины", icon: ShieldAlert },
  { key: "settings", label: "Настройки", icon: Settings },
];

export function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<string>("dashboard");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin_login") === "1") {
      sessionStorage.setItem("nmchv_admin_session", "1");
      window.history.replaceState({}, document.title, window.location.pathname);
      setAuthed(true);
    } else {
      setAuthed(!!sessionStorage.getItem("nmchv_admin_session"));
    }
  }, []);

  if (authed === null) return null;

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg p-6">
        <Card className="w-full max-w-md p-8">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-6 h-6 text-brand-blue" />
            <h2 className="text-xl font-bold text-brand-text">Административная панель</h2>
          </div>
          <p className="text-brand-textMuted mb-6">
            Доступ ограничен. Вход выполняется через centralized авторизацию
            личного кабинета nmchv.
          </p>
          <LinkButton
            href={`https://login.nmchv.ru/login?redirect_to=${encodeURIComponent(
              window.location.origin + "/admin?admin_login=1"
            )}`}
            external
            className="w-full"
          >
            <LogIn className="w-4 h-4 mr-2" /> Войти через login.nmchv.ru
          </LinkButton>
          <p className="mt-6 text-xs text-brand-textDim">
            Права доступа проверяются централизованно. Секретные ключи на
            клиенте не хранятся.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-brand-border bg-brand-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="text-xl font-bold text-brand-text">
              Appointment · Админ
            </Link>
            <Link
              to="/"
              className="text-sm text-brand-textMuted hover:text-brand-text underline underline-offset-4"
            >
              К публичному сайту
            </Link>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-64 border-r border-brand-border bg-brand-surface flex-col">
          <div className="p-4 space-y-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors",
                    tab === t.key
                      ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/30"
                      : "text-brand-textMuted hover:text-brand-text hover:bg-brand-surfaceHover"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Container>
            {tab === "dashboard" && <AdminDashboard />}
            {tab === "directions" && <AdminDirections />}
            {tab === "schedule" && <AdminSchedule />}
            {tab === "services" && <AdminServices />}
            {tab === "reviews" && <AdminReviews />}
            {tab === "faq" && <AdminFaq />}
            {tab === "events" && <AdminEvents />}
            {tab === "terms" && <AdminTerms />}
            {tab === "settings" && <AdminSettings />}
          </Container>
        </div>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/* ---------- Dashboard ---------- */
function AdminDashboard() {
  const { data: directions } = useData("appointment_directions");
  const { data: reviews } = useData("appointment_reviews", {
    filters: [["is_published", "eq", true]],
  });
  const { data: events } = useData("appointment_events", {
    filters: [["is_published", "eq", true]],
  });
  const { data: schedule } = useData("appointment_schedule", {
    filters: [["status", "eq", "free"]],
  });

  const stat = (label: string, value: number, Icon: any) => (
    <Card className="p-5">
        <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-brand-surface flex items-center justify-center text-brand-blue">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-brand-textMuted">{label}</p>
          <p className="text-lg font-bold text-brand-text">{value}</p>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Обзор панели</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stat("Направления", (directions || []).length, LayoutDashboard)}
        {stat("Опубликованных отзывов", (reviews || []).length, Users)}
        {stat("Ближайших событий", (events || []).length, Calendar)}
        {stat("Свободных окон", (schedule || []).length, Calendar)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6">
          <h3 className="font-semibold text-brand-text mb-4">Статус разделов</h3>
          <p className="text-sm text-brand-textMuted">
            Публичная часть работает без авторизации. Админ-панель защищена
            централизованным входом через login.nmchv.ru.
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Directions CRUD ---------- */
function AdminDirections() {
  const { data, loading, refetch } = useData("appointment_directions", {
    order: { column: "order_index" },
  });
  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState<string | null>(null);

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload: any = {
      title: form.title,
      description: form.description,
      short_description: form.short_description,
      audience: form.audience,
      topics: form.topics
        ? Array.isArray(form.topics)
          ? form.topics
          : form.topics.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [],
      goals: form.goals
        ? Array.isArray(form.goals)
          ? form.goals
          : form.goals.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [],
      materials: form.materials
        ? Array.isArray(form.materials)
          ? form.materials
          : form.materials.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [],
      duration_minutes: Number(form.duration_minutes) || 60,
      price: Number(form.price) || 0,
      currency: form.currency || "RUB",
      format: form.format,
      booking_link: form.booking_link || null,
      image_url: form.image_url || null,
      order_index: Number(form.order_index) || 0,
      is_published: form.is_published !== false,
    };
    if (editing) {
      await dbUpdate("appointment_directions", editing, payload);
    } else {
      await dbInsert("appointment_directions", payload);
    }
    setForm({});
    setEditing(null);
    refetch();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <h2 className="text-2xl font-bold text-brand-text">Направления</h2>
        <Button onClick={() => setEditing("new")}>+ Добавить</Button>
      </div>

      {editing === "new" || editing && (data || []).find((d: any) => d.id === editing) ? (
        <EditDirectionForm
          initial={editing ? (data || []).find((d: any) => d.id === editing) : undefined}
          onSave={save}
          form={form}
          setForm={setForm}
        />
      ) : null}

      <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Название</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Цена</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Опубликовано</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase text-right">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((d: any) => (
              <tr key={d.id} className="border-b border-brand-border hover:bg-brand-surfaceHover">
                <td className="px-4 py-3 text-brand-text">{d.title}</td>
                <td className="px-4 py-3 text-brand-textMuted">{d.price} {d.currency}</td>
                <td className="px-4 py-3">
                  <Badge variant={d.is_published ? "success" : "default"}>
                    {d.is_published ? "Опубликовано" : "Скрыто"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right text-brand-textMuted">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(d.id)}
                    className="mr-2"
                  >
                    Редактировать
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Удалить направление?")) {
                        dbDelete("appointment_directions", d.id).then(refetch);
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EditDirectionForm({
  initial,
  onSave,
  form,
  setForm,
}: {
  initial: Direction | undefined;
  onSave: (e: React.FormEvent) => void;
  form: any;
  setForm: React.Dispatch<React.SetStateAction<any>>;
}) {
  useEffect(() => {
    setForm(initial ? { ...initial } : {});
  }, [initial]);

  const field = (name: string, label: string, type = "text", placeholder?: string) => (
    <div className="mb-4">
      <label className="block text-xs font-semibold text-brand-textMuted mb-1">
        {label}
      </label>
      <input
        name={name}
        value={form[name] ?? ""}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        type={type}
        className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <Card className="p-6 mb-6">
      <h3 className="font-semibold text-brand-text mb-4">
        {initial ? "Редактировать направление" : "Новое направление"}
      </h3>
      <form onSubmit={onSave} className="space-y-4">
        {field("title", "Название *", "text", "Название направления")}
        {field("short_description", "Краткое описание", "text")}
        {field("audience", "Целевая аудитория", "text")}
        {field("topics", "Темы (через запятую)", "text")}
        {field("goals", "Цели обучения (через запятую)", "text")}
        {field("materials", "Материалы (через запятую)", "text")}
        {field("duration_minutes", "Продолжительность (мин)", "number")}
        {field("price", "Стоимость", "number")}
        {field("currency", "Валюта", "text", "RUB")}
        {field("format", "Формат занятий", "text")}
        {field("booking_link", "Ссылка на запись", "url")}
        {field("image_url", "URL изображения", "url")}
        <div className="mb-4 flex items-center gap-2">
          <input
            id="is_published"
            type="checkbox"
            checked={form.is_published !== false}
            onChange={(e) =>
              setForm({ ...form, is_published: e.target.checked })
            }
            className="rounded border-brand-border bg-brand-bg text-brand-blue focus:ring-brand-blue"
          />
          <label htmlFor="is_published" className="text-sm text-brand-text">
            Опубликовано
          </label>
        </div>
        <div className="flex gap-3 pt-4">
          <Button type="submit">Сохранить</Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              setForm({});
            }}
          >
            Отмена
          </Button>
        </div>
      </form>
    </Card>
  );
}

/* ---------- Services ---------- */
function AdminServices() {
  const { data, loading, refetch } = useData("appointment_services", {
    order: { column: "order_index" },
  });
  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState<string | null>(null);

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      url: form.url,
      image_url: form.image_url || null,
      order_index: 0,
      is_published: true,
    };
    if (editing) await dbUpdate("appointment_services", editing, payload);
    else await dbInsert("appointment_services", payload);
    setForm({});
    setEditing(null);
    refetch();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Образовательные сервисы</h2>
      <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Название</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Ссылка</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-brand-textMuted uppercase">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((s: any) => (
              <tr key={s.id} className="border-b border-brand-border">
                <td className="px-4 py-3 text-brand-text">{s.title}</td>
                <td className="px-4 py-3 text-brand-textMuted text-sm">{s.url}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(s.id);
                      setForm({ title: s.title, description: s.description, url: s.url, image_url: s.image_url });
                    }}
                    className="mr-2"
                  >
                    Редактировать
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Удалить сервис?")) {
                        dbDelete("appointment_services", s.id).then(refetch);
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card className="p-6 mt-6">
        <h3 className="font-semibold text-brand-text mb-4">
          {editing ? "Редактировать сервис" : "Новый сервис"}
        </h3>
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Название</label>
            <input
              value={form.title ?? ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Ссылка</label>
            <input
              value={form.url ?? ""}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Описание</label>
            <input
              value={form.description ?? ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Изображение</label>
            <input
              value={form.image_url ?? ""}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div className="md:col-span-3 flex gap-3 pt-4">
            <Button type="submit">Сохранить</Button>
            <Button variant="outline" type="button" onClick={() => { setForm({}); setEditing(null); }}>
              Отмена
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

/* ---------- Schedule ---------- */
function AdminSchedule() {
  const { data, loading, refetch } = useData("appointment_schedule", {
    order: { column: "date" },
  });
  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Управление расписанием</h2>
      <p className="text-brand-textMuted text-sm">
        Временные окна:, свободные / занятые / недоступные. Редактирование
        через вкладку расписания на публичном сайте дублируется здесь.
      </p>
      <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Дата</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Время</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Статус</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-brand-textMuted uppercase">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((s: any) => (
              <tr key={s.id} className="border-b border-brand-border">
                <td className="px-4 py-3 text-brand-text">{s.date}</td>
                <td className="px-4 py-3 text-brand-textMuted">
                  {s.start_time} – {s.end_time}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      s.status === "free"
                        ? "success"
                        : s.status === "booked"
                        ? "danger"
                        : "default"
                    }
                    className="text-xs"
                  >
                    {s.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const next =
                        s.status === "free"
                          ? "booked"
                          : s.status === "booked"
                          ? "unavailable"
                          : "free";
                      dbUpdate("appointment_schedule", s.id, {
                        status: next,
                      }).then(refetch);
                    }}
                  >
                    {s.status === "free" ? "Занято" : s.status === "booked" ? "Недоступно" : "Свободно"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Удалить окно?")) {
                        dbDelete("appointment_schedule", s.id).then(refetch);
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- Reviews ---------- */
function AdminReviews() {
  const { data, loading, refetch } = useData("appointment_reviews", {
    order: { column: "order_index" },
  });
  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Отзывы</h2>
      <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Автор</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Текст</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Опубликовано</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-brand-textMuted uppercase">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((r: any) => (
              <tr key={r.id} className="border-b border-brand-border">
                <td className="px-4 py-3 text-brand-text">{r.author}</td>
                <td className="px-4 py-3 text-brand-textMuted text-sm line-clamp-2">
                  {r.text}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={r.is_published ? "success" : "default"}
                    className="text-xs"
                  >
                    {r.is_published ? "Опубликовано" : "На модерации"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      dbUpdate("appointment_reviews", r.id, {
                        is_published: !r.is_published,
                      }).then(refetch);
                    }}
                  >
                    {r.is_published ? "Скрыть" : "Опубликовать"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Удалить отзыв?")) {
                        dbDelete("appointment_reviews", r.id).then(refetch);
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- FAQ ---------- */
function AdminFaq() {
  const { data, loading, refetch } = useData("appointment_faq", {
    order: { column: "order_index" },
  });
  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState<string | null>(null);

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      category: form.category,
      question: form.question,
      answer: form.answer,
      order_index: 0,
      is_published: true,
    };
    if (editing) await dbUpdate("appointment_faq", editing, payload);
    else await dbInsert("appointment_faq", payload);
    setForm({});
    setEditing(null);
    refetch();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">FAQ</h2>
      <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Категория</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Вопрос</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-brand-textMuted uppercase">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((q: any) => (
              <tr key={q.id} className="border-b border-brand-border">
                <td className="px-4 py-3 text-brand-text">{q.category}</td>
                <td className="px-4 py-3 text-brand-textMuted text-sm">{q.question}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(q.id);
                      setForm({ category: q.category, question: q.question, answer: q.answer });
                    }}
                    className="mr-2"
                  >
                    Редактировать
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Удалить вопрос?")) {
                        dbDelete("appointment_faq", q.id).then(refetch);
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card className="p-6 mt-6">
        <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Категория</label>
            <input
              value={form.category ?? ""}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Вопрос</label>
            <input
              value={form.question ?? ""}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Ответ</label>
            <input
              value={form.answer ?? ""}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div className="md:col-span-2 flex gap-3 pt-4">
            <Button type="submit">Сохранить</Button>
            <Button variant="outline" type="button" onClick={() => { setForm({}); setEditing(null); }}>
              Отмена
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

/* ---------- Events ---------- */
function AdminEvents() {
  const { data, loading, refetch } = useData("appointment_events", {
    order: { column: "event_date" },
  });
  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-brand-surface" />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Мероприятия (олимпиады)</h2>
      <div className="overflow-x-auto border border-brand-border rounded-xl bg-brand-surface">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Название</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Дата</th>
              <th className="px-4 py-3 text-xs font-semibold text-brand-textMuted uppercase">Статус</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-brand-textMuted uppercase">Действия</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((e: any) => (
              <tr key={e.id} className="border-b border-brand-border">
                <td className="px-4 py-3 text-brand-text">{e.title}</td>
                <td className="px-4 py-3 text-brand-textMuted">{e.event_date}</td>
                <td className="px-4 py-3">{e.status}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="outline" size="sm" onClick={() => {}} className="mr-2">
                    Редактировать
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Удалить событие?")) {
                        dbDelete("appointment_events", e.id).then(refetch);
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- Terms ---------- */
function AdminTerms() {
  const { value: term } = useSetting("term_of_the_day");
  const [value, setValue] = useState<string>((term as any)?.term || "");
  const [def, setDef] = useState<string>((term as any)?.definition || "");

  async function save() {
    await dbUpsertSettings("term_of_the_day", {
      term: value,
      definition: def,
      updated_at: new Date().toISOString(),
    });
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Географические термины</h2>
      <p className="text-brand-textMuted text-sm">
        Резервное значение термина дня, если wiki.nmchv.ru недоступен.
      </p>
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Термин</label>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Определение</label>
            <input
              value={def}
              onChange={(e) => setDef(e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div className="md:col-span-2 flex gap-3 pt-4">
            <Button onClick={save}>Сохранить термин</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------- Settings ---------- */
function AdminSettings() {
  const { value: contacts } = useSetting("contacts");
  const [email, setEmail] = useState<string>((contacts as any)?.email || "");
  const [telegram, setTelegram] = useState<string>((contacts as any)?.telegram || "");

  async function save() {
    await dbUpsertSettings("contacts", { email, telegram });
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-text">Контакты и ссылки</h2>
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Электронная почта</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-textMuted mb-1">Telegram</label>
            <input
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
          <div className="md:col-span-2 flex gap-3 pt-4">
            <Button onClick={save}>Сохранить контакты</Button>
          </div>
        </div>
        <p className="mt-4 text-xs text-brand-textDim">
          Все остальные настройки (SEO, соцсети, расписание) редактируются через
          таблицу appointment_settings в Supabase.
        </p>
      </Card>
    </div>
  );
}
