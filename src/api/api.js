
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function apiRequest(
  path,
  { method = "GET", body, token } = {}
) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Не удалось подключиться к серверу. Проверь, запущен ли бэкенд."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || `Ошибка сервера: ${response.status}`
    );
  }

  return data;
}
