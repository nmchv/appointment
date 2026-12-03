const API_BASE = "";

async function request(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  const res = await fetch(String(input), {
    ...init,
    headers,
    credentials: "include",
  });
  return res;
}

export async function apiGet(path: string) {
  const res = await request(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API ${path} ${res.status}`);
  return res.json();
}

export async function apiPost(path: string, body: unknown) {
  const res = await request(`${API_BASE}${path}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${path} ${res.status}`);
  return res.json();
}

export async function apiPatch(path: string, body: unknown) {
  const res = await request(`${API_BASE}${path}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${path} ${res.status}`);
  return res.json();
}

export async function apiDelete(path: string) {
  const res = await request(`${API_BASE}${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`API ${path} ${res.status}`);
  return res.json();
}

export async function adminLogin(password: string) {
  const res = await request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new Error("login_failed");
  return res.json();
}

export async function adminLogout() {
  const res = await request("/api/admin/logout", { method: "POST" });
  return res.ok;
}

export async function adminSession() {
  const res = await request("/api/admin/session");
  if (!res.ok) return { authed: false };
  return res.json();
}

export async function adminList(table: string, params: Record<string, string> = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiGet(`/api/admin/${table}${qs ? "?" + qs : ""}`);
}

export async function adminCreate(table: string, body: unknown) {
  return apiPost(`/api/admin/${table}`, body);
}

export async function adminUpdate(table: string, id: string, body: unknown) {
  return apiPatch(`/api/admin/${table}/${id}`, body);
}

export async function adminRemove(table: string, id: string) {
  return apiDelete(`/api/admin/${table}/${id}`);
}

export async function adminUpsertSetting(key: string, value: unknown) {
  return apiPost(`/api/admin/settings/${key}`, { value });
}
