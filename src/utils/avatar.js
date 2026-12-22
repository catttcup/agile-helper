// Палитра для аватарок — детерминированная по имени
const COLORS = [
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
];

// Простой hash, чтобы один и тот же пользователь всегда получал один цвет
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Извлекаем инициалы из любого формата assignee
export function getInitials(assignee) {
  if (!assignee) return "?";

  // Объект: { name, initials, email, username }
  if (typeof assignee === "object") {
    if (assignee.initials) return String(assignee.initials).slice(0, 2).toUpperCase();
    const name = assignee.name || assignee.username || assignee.email || "";
    return getInitials(name);
  }

  const str = String(assignee).trim();
  if (!str) return "?";

  // Уже инициалы ("АК", "AK")
  if (/^[A-Za-zА-Яа-яЁё]{1,2}$/.test(str)) return str.toUpperCase();

  // Имя Фамилия → инициалы
  const parts = str.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  // Email → первые 2 буквы до @
  if (str.includes("@")) {
    return str.split("@")[0].slice(0, 2).toUpperCase();
  }

  // Одно слово → первые 2 буквы
  return str.slice(0, 2).toUpperCase();
}

// Детерминированный цвет по имени/ID
export function getAvatarColor(assignee) {
  const key =
    typeof assignee === "object"
      ? assignee.id || assignee.name || assignee.email || JSON.stringify(assignee)
      : String(assignee);
  return COLORS[hashString(key) % COLORS.length];
}