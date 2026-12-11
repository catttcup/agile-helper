
import { apiRequest } from "../api/api";

const TOKEN_KEY = "agile-helper-token";
const SESSION_KEY = "agile-helper-session";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);

  const session = {
    id: user.user_id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  return session;
}

export async function loginUser({ email, password }) {
  const result = await apiRequest("/api/auth/login", {
    method: "POST",
    body: {
      email: email.trim().toLowerCase(),
      password,
    },
  });

  const token = result.access_token;

  if (!token) {
    throw new Error("Сервер не вернул токен авторизации.");
  }

  try {
    const user = await apiRequest("/api/users/me", { token });
    return saveSession(token, user);
  } catch (error) {
    clearSession();
    throw error;
  }
}

export async function registerUser({ name, email, password }) {
  await apiRequest("/api/auth/register", {
    method: "POST",
    body: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    },
  });

  // После регистрации автоматически выполняем вход,
  // потому что сервер регистрации не возвращает JWT-токен.
  return loginUser({ email, password });
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
}
export async function getCurrentUser() {
  const token = getToken();
  if (!token) throw new Error("Нет токена");
  return await apiRequest("/api/users/me", { token });
}
