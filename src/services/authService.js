const SESSION_KEY = "agile-helper-session";
const USERS_KEY = "agile-helper-users";

export function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  catch { return null; }
}
export function registerUser({ name, email, password }) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error("Аккаунт с такой почтой уже существует.");
  }
  const user = { id: `user-${Date.now()}`, name: name.trim(), email: normalizedEmail, password };
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const session = { id: user.id, name: user.name, email: user.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}
export function loginUser({ email, password }) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((item) => item.email === normalizedEmail && item.password === password);
  if (!user) throw new Error("Не удалось войти. Проверьте почту и пароль или зарегистрируйтесь.");
  const session = { id: user.id, name: user.name, email: user.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}
export function clearSession() { localStorage.removeItem(SESSION_KEY); }
