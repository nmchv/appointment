import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import JWT from "jsonwebtoken";
import rateLimit from "express-rate-limit";

const PORT = Number(process.env.PORT || 3000);
const NODE_ENV = process.env.NODE_ENV || "development";
const IS_PROD = NODE_ENV === "production";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const SESSION_SECRET = process.env.SESSION_SECRET;
const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 24 * 60 * 60 * 1000);

const required = [
  ["SUPABASE_URL", SUPABASE_URL],
  ["SUPABASE_SERVICE_ROLE_KEY", SUPABASE_SERVICE_ROLE_KEY],
  ["ADMIN_PASSWORD_HASH", ADMIN_PASSWORD_HASH],
  ["SESSION_SECRET", SESSION_SECRET],
];
const missing = required.filter(([, v]) => !v);
if (missing.length > 0) {
  console.error(
    `[appointment-server] Missing required env vars: ${missing
      .map(([k]) => k)
      .join(", ")}`
  );
  console.error(
    `[appointment-server] Set them in a .env file or the hosting environment before starting.`
  );
}

const app = express();

app.set("trust proxy", IS_PROD);

app.use(
  cors({
    origin: IS_PROD ? false : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ADMIN_TABLES = new Set([
  "appointment_settings",
  "appointment_content",
  "appointment_directions",
  "appointment_services",
  "appointment_schedule",
  "appointment_schedule_exceptions",
  "appointment_reviews",
  "appointment_faq",
  "appointment_events",
  "appointment_terms_cache",
]);

const SESSION_COOKIE = "appointment_session";

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: IS_PROD ? "lax" : "lax",
    path: "/",
    maxAge: SESSION_TTL_MS,
  };
}

function signSession() {
  const now = Math.floor(Date.now() / 1000);
  return JWT.sign({ sub: "appointment-admin", iat: now }, SESSION_SECRET, {
    expiresIn: Math.max(1, Math.floor(SESSION_TTL_MS / 1000)),
  });
}

function verifySession(req, res, next) {
  const token = req.cookies[SESSION_COOKIE];
  if (!token) {
    return res.status(401).json({ error: "no_session" });
  }
  try {
    JWT.verify(token, SESSION_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: "invalid_session" });
  }
}

const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  message: { error: "too_many_attempts" },
  standardHeaders: true,
  legacyHeaders: false,
});

const adminApiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120,
  message: { error: "too_many_requests" },
  standardHeaders: true,
  legacyHeaders: false,
});

// Health
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "appointment" });
});

// ---- Admin authentication ----

app.post("/api/admin/login", loginLimiter, async (req, res) => {
  if (!ADMIN_PASSWORD_HASH) {
    return res.status(500).json({ error: "auth_not_configured" });
  }
  const { password } = req.body || {};
  if (typeof password !== "string" || password.length === 0) {
    return res.status(400).json({ error: "password_required" });
  }

  let valid = false;
  try {
    valid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  } catch {
    valid = false;
  }

  if (!valid) {
    return res.status(401).json({ error: "invalid_password" });
  }

  const token = signSession();
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
  return res.json({ ok: true });
});

app.post("/api/admin/logout", (_req, res) => {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  return res.json({ ok: true });
});

app.get("/api/admin/session", verifySession, (_req, res) => {
  return res.json({ authed: true });
});

// ---- Admin CRUD proxy (trusted server-side, service_role) ----

function requireBody(res, body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ error: "invalid_body" });
    return false;
  }
  return true;
}

const adminAuth = [adminApiLimiter, verifySession];

app.get("/api/admin/:table", ...adminAuth, async (req, res) => {
  const { table } = req.params;
  if (!ADMIN_TABLES.has(table)) {
    return res.status(404).json({ error: "unknown_table" });
  }
  let query = supabaseAdmin.from(table).select("*");
  const { order, limit, ...filters } = req.query;
  if (order) {
    const [col, dir = "asc"] = String(order).split(":");
    query = query.order(col, { ascending: dir !== "desc" });
  }
  if (limit) {
    query = query.limit(Number(limit));
  }
  for (const [col, val] of Object.entries(filters)) {
    if (val === undefined || val === "") continue;
    query = query.eq(col, val);
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ data: data ?? [] });
});

app.post("/api/admin/:table", ...adminAuth, async (req, res) => {
  const { table } = req.params;
  if (!ADMIN_TABLES.has(table)) {
    return res.status(404).json({ error: "unknown_table" });
  }
  const body = req.body;
  if (!requireBody(res, body)) return;
  const { data, error } = await supabaseAdmin.from(table).insert(body).select();
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ data: data?.[0] });
});

app.patch("/api/admin/:table/:id", ...adminAuth, async (req, res) => {
  const { table, id } = req.params;
  if (!ADMIN_TABLES.has(table)) {
    return res.status(404).json({ error: "unknown_table" });
  }
  const body = req.body;
  if (!requireBody(res, body)) return;
  const { data, error } = await supabaseAdmin
    .from(table)
    .update(body)
    .eq("id", id)
    .select();
  if (error) return res.status(400).json({ error: error.message });
  if (!data || data.length === 0) {
    return res.status(404).json({ error: "not_found" });
  }
  return res.json({ data: data[0] });
});

app.delete("/api/admin/:table/:id", ...adminAuth, async (req, res) => {
  const { table, id } = req.params;
  if (!ADMIN_TABLES.has(table)) {
    return res.status(404).json({ error: "unknown_table" });
  }
  const { error } = await supabaseAdmin.from(table).delete().eq("id", id);
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ ok: true });
});

app.post("/api/admin/settings/:key", ...adminAuth, async (req, res) => {
  const { key } = req.params;
  const body = req.body;
  if (!requireBody(res, body)) return;
  const { error } = await supabaseAdmin
    .from("appointment_settings")
    .upsert({ key, value: body.value, updated_at: new Date().toISOString() }, {
      onConflict: "key",
    });
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ ok: true });
});

// ---- Serve SPA (production) ----
if (IS_PROD) {
  const { fileURLToPath } = await import("url");
  const { dirname, join } = await import("path");
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const distPath = join(__dirname, "..", "dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    res.sendFile(join(distPath, "index.html"));
  });
}

const server = app.listen(PORT, () => {
  console.log(
    `[appointment-server] listening on http://localhost:${PORT} (${NODE_ENV})`
  );
});

export default server;
