import { useState, useEffect } from "react";
import {
  Search,
  UserPlus,
  MoreHorizontal,
  GripVertical,
  Plus,
  Camera,
  LogOut,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getSession, clearSession, getToken } from "../services/authService";
import { apiRequest } from "../api/api";
import { useTheme } from "../context/ThemeContext";

const TABS = [
  { id: "board", label: "Настройки доски" },
  { id: "profile", label: "Мой профиль" },
];
const ROLES_STORAGE_KEY = "project-roles";
const DEMO_MEMBERS = [
  {
    id: "2",
    name: "Дмитрий Козлов",
    email: "dmitry@studio.team",
    initials: "ДК",
    color:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    role: "admin",
  },
  {
    id: "3",
    name: "Мария Соколова",
    email: "maria@studio.team",
    initials: "МС",
    color:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    role: "member",
  },
  {
    id: "4",
    name: "Илья Волков",
    email: "ilya@studio.team",
    initials: "ИВ",
    color: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
    role: "member",
  },
  {
    id: "5",
    name: "Елена Орлова",
    email: "elena@studio.team",
    initials: "ЕО",
    color:
      "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
    role: "member",
  },
  {
    id: "6",
    name: "Павел Смирнов",
    email: "pavel@studio.team",
    initials: "ПС",
    color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
    role: "viewer",
  },
];

const ROLE_CARDS = [
  {
    title: "Администратор",
    text: "Участники, настройки и все задачи проекта.",
  },
  { title: "Участник", text: "Создание, редактирование и обсуждение задач." },
  {
    title: "Наблюдатель",
    text: "Чтение проекта и комментарии без изменения задач.",
  },
];

const COLUMNS = [
  {
    id: "todo",
    name: "К работе",
    color: "bg-slate-400",
    statusType: "not_started",
    wip: null,
    count: 3,
  },
  {
    id: "inProgress",
    name: "В работе",
    color: "bg-amber-400",
    statusType: "in_progress",
    wip: 3,
    count: 4,
  },
  {
    id: "review",
    name: "На проверке",
    color: "bg-violet-400",
    statusType: "in_progress",
    wip: 2,
    count: 2,
  },
  {
    id: "done",
    name: "Готово",
    color: "bg-emerald-500",
    statusType: "done",
    wip: null,
    count: 2,
  },
];

const STATUS_TYPES = {
  not_started: "Не начато",
  in_progress: "В процессе",
  done: "Завершено",
};

function getInitials(name) {
  if (!name) return "??";
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const inputClass =
  "w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-400 dark:disabled:text-gray-500 transition-colors";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </span>
      {children}
    </label>
  );
}

function Toggle({ on, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-indigo-600" : "bg-gray-200 dark:bg-gray-700"} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState("board");
  const session = getSession();

  return (
    <div className="mx-auto max-w-5xl p-8 bg-white dark:bg-[#17191F] min-h-screen transition-colors">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Настройки
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {session?.name
            ? `Профиль: ${session.name}`
            : "Управление проектом и личными предпочтениями"}
        </p>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${tab === item.id ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "board" && <BoardTab />}
        {tab === "profile" && <ProfileTab session={session} />}
      </div>
    </div>
  );
}

function MembersTab({ session }) {
  const [members, setMembers] = useState(() => {
    const saved = JSON.parse(localStorage.getItem(ROLES_STORAGE_KEY) || "null");
    if (!saved) return DEMO_MEMBERS;
    return DEMO_MEMBERS.map((m) => ({
      ...m,
      role: saved[m.id] || m.role,
    }));
  });
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");

  // Проверяем роль пользователя из сессии
  // admin и scrum_master могут управлять ролями
  const canManageRoles =
    session?.role === "admin" || session?.role === "scrum_master";
  const loadingPermissions = false;

  const handleRoleChange = async (userId, newRole) => {
    if (!canManageRoles) {
      alert("У вас нет прав для управления ролями");
      return;
    }
    try {
      const token = getToken();
      await apiRequest(`/api/users/${userId}/roles`, {
        method: "POST",
        token,
        body: { role_name: newRole },
      });
      setMembers((list) =>
        list.map((item) =>
          item.id === userId ? { ...item, role: newRole } : item,
        ),
      );
    } catch (err) {
      console.error("Не удалось изменить роль:", err);
      if (err.message.includes("403")) {
        alert("Ошибка 403: недостаточно прав");
      } else {
        alert(`Ошибка: ${err.message}`);
      }
    }
  };

  const youMember = session
    ? {
        id: "me",
        name: session.name || "Пользователь",
        email: session.email || "",
        initials: getInitials(session.name || "П"),
        color:
          "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300",
        role: session.role || "owner",
        you: true,
      }
    : null;

  const allMembers = youMember ? [youMember, ...members] : members;

  const visible = allMembers.filter((m) => {
    const q = query.trim().toLowerCase();
    const hit =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q);
    return hit && (role === "all" || m.role === role);
  });

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Участники и роли
          </h2>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {allMembers.length} участников · доступ только к этому проекту
          </p>
        </div>
        {loadingPermissions && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Загрузка прав...
          </p>
        )}
        {!loadingPermissions && !canManageRoles && (
          <p className="text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
            ⚠️ У вас нет прав для управления ролями. Обратитесь к администратору
            проекта.
          </p>
        )}
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <UserPlus size={16} /> Пригласить участника
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Найти по имени или почте..."
            className="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#20232B] py-2 pl-9 pr-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 transition-colors"
          />
        </div>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#20232B] px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-indigo-400 transition-colors"
        >
          <option value="all">Все роли</option>
          <option value="owner">Владелец</option>
          <option value="admin">Администратор</option>
          <option value="member">Участник</option>
          <option value="viewer">Наблюдатель</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] transition-colors">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-[#1A1C23] text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400 transition-colors">
            <tr>
              <th className="px-4 py-3">Участник</th>
              <th className="px-4 py-3">Доступ</th>
              <th className="px-4 py-3">Роль в проекте</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {visible.map((m) => (
              <tr key={m.id} className="transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${m.color}`}
                    >
                      {m.initials}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-200">
                        {m.name}
                        {m.you && (
                          <span className="font-normal text-gray-400 dark:text-gray-500">
                            {" "}
                            (вы)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {m.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{" "}
                    Активен
                  </span>
                </td>
                <td className="px-4 py-3">
                  {m.role === "owner" ? (
                    <span className="inline-flex rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 text-gray-700 dark:text-gray-300 transition-colors">
                      Владелец
                    </span>
                  ) : (
                    <select
                      value={m.role}
                      onChange={(e) => {
                        const newRole = e.target.value;
                        setMembers((list) => {
                          const updated = list.map((item) =>
                            item.id === m.id
                              ? { ...item, role: newRole }
                              : item,
                          );
                          const toSave = {};
                          updated.forEach((u) => {
                            toSave[u.id] = u.role;
                          });
                          localStorage.setItem(
                            ROLES_STORAGE_KEY,
                            JSON.stringify(toSave),
                          );
                          return updated;
                        });
                      }}
                      className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-400 transition-colors"
                    >
                      <option value="admin">Администратор</option>
                      <option value="scrum_master">Scrum-мастер</option>
                      <option value="member">Участник</option>
                      <option value="viewer">Наблюдатель</option>
                    </select>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    className="rounded-md p-1.5 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    disabled
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {ROLE_CARDS.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] p-4 transition-colors"
          >
            <div className="font-medium text-gray-900 dark:text-gray-200">
              {card.title}
            </div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {card.text}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
        Владельца нельзя удалить или понизить в роли.
      </p>
    </div>
  );
}

function BoardTab() {
  const [columns, setColumns] = useState(COLUMNS);
  const [warn, setWarn] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const patch = (id, field, value) => {
    setColumns((list) =>
      list.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
    setDirty(true);
  };

  const overflow = columns.find((c) => c.wip != null && c.count > c.wip);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setDirty(false);
  };

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Колонки доски
          </h2>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Порядок колонок определяет движение задач.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-600 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          disabled
        >
          <Plus size={16} /> Добавить колонку
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] transition-colors">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-[#1A1C23] text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400 transition-colors">
            <tr>
              <th className="w-10 px-3 py-3" />
              <th className="px-3 py-3">Название колонки</th>
              <th className="px-3 py-3">Тип статуса</th>
              <th className="px-3 py-3">WIP-лимит</th>
              <th className="px-3 py-3">Сейчас в колонке</th>
              <th className="w-10 px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {columns.map((col) => {
              const hit = col.wip != null && col.count >= col.wip;
              return (
                <tr key={col.id} className="group transition-colors">
                  <td className="px-3 py-3 text-gray-300 dark:text-gray-600">
                    <GripVertical size={16} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${col.color}`}
                      />
                      <input
                        value={col.name}
                        onChange={(e) => patch(col.id, "name", e.target.value)}
                        className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-gray-900 dark:text-gray-100 outline-none hover:border-gray-200 dark:hover:border-gray-600 focus:border-indigo-400 transition-colors"
                      />
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={col.statusType}
                      onChange={(e) =>
                        patch(col.id, "statusType", e.target.value)
                      }
                      className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-2 py-1.5 text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-400 transition-colors"
                    >
                      {Object.entries(STATUS_TYPES).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <input
                      type="number"
                      min="0"
                      placeholder="—"
                      value={col.wip ?? ""}
                      onChange={(e) =>
                        patch(
                          col.id,
                          "wip",
                          e.target.value === "" ? null : Number(e.target.value),
                        )
                      }
                      className="w-16 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-2 py-1.5 text-center text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-400 transition-colors"
                    />
                  </td>
                  <td className="px-3 py-3">
                    {col.wip != null ? (
                      <span
                        className={
                          hit
                            ? "font-medium text-red-600 dark:text-red-400"
                            : "text-gray-600 dark:text-gray-300"
                        }
                      >
                        {col.count} / {col.wip}
                        {hit ? " · лимит достигнут" : ""}
                      </span>
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400">
                        {col.count} задачи
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      className="rounded-md p-1.5 text-gray-400 dark:text-gray-500 opacity-0 hover:bg-gray-100 dark:hover:bg-gray-700 group-hover:opacity-100 transition-colors"
                      disabled
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] p-5 transition-colors">
          <h3 className="font-medium text-gray-900 dark:text-gray-200">
            Поведение при превышении WIP
          </h3>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-gray-800 dark:text-gray-300">
                Показывать предупреждение
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Перенос разрешён. Переполненная колонка выделяется.
              </p>
            </div>
            <Toggle
              on={warn}
              onClick={() => {
                setWarn((v) => !v);
                setDirty(true);
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] p-5 transition-colors">
          <h3 className="font-medium text-gray-900 dark:text-gray-200">
            Предпросмотр переполнения
          </h3>
          {overflow ? (
            <div className="mt-3">
              <div className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {overflow.name} · {overflow.count} / {overflow.wip}
              </div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                WIP превышен на {overflow.count - overflow.wip} задачу.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-gray-400 dark:text-gray-500">
              Нет колонок с превышением лимита.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-3">
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => {
            setColumns(COLUMNS);
            setWarn(true);
            setDirty(false);
          }}
          className="rounded-lg border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 transition-colors"
        >
          Отменить
        </button>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? "Сохраняем..." : "Сохранить изменения"}
        </button>
      </div>
    </div>
  );
}

function ProfileTab({ session }) {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState(
    () => session?.name?.split(" ")[0] || "",
  );
  const [lastName, setLastName] = useState(
    () => session?.name?.split(" ").slice(1).join(" ") || "",
  );
  const [email, setEmail] = useState(session?.email || "");
  const [position, setPosition] = useState("Product designer");
  const [timezone, setTimezone] = useState("Москва · UTC+3");
  const { theme, setTheme } = useTheme();
  const [notes, setNotes] = useState({
    mentions: true,
    assigned: true,
    sprint: false,
  });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fullName = `${firstName} ${lastName}`.trim() || "Пользователь";
  const initials = getInitials(fullName);

  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const token = getToken();
      if (!token) throw new Error("Нет активной сессии. Войдите заново.");

      const updated = await apiRequest("/api/users/me", {
        method: "PATCH",
        token,
        body: { name: fullName, email: email.trim().toLowerCase() },
      });

      const newSession = {
        ...session,
        name: updated.name,
        email: updated.email,
      };
      localStorage.setItem("agile-helper-session", JSON.stringify(newSession));

      setDirty(false);
      setFeedback({ type: "ok", text: "Профиль сохранён" });
      setTimeout(() => window.location.reload(), 700);
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Ошибка сохранения" });
    } finally {
      setSaving(false);
    }
  };

  const themes = [
    { id: "light", label: "Светлая", box: "bg-white" },
    { id: "dark", label: "Тёмная", box: "bg-gray-900" },
    {
      id: "system",
      label: "Система",
      box: "bg-gradient-to-r from-white to-gray-900",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <h2 className="mb-5 text-lg font-semibold text-gray-900 dark:text-white">
          Мой профиль
        </h2>

        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-xl font-semibold text-indigo-700 dark:text-indigo-300 transition-colors">
            {initials}
          </div>
          <div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-600 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              disabled
            >
              <Camera size={14} /> Изменить фото
            </button>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              JPG, PNG · до 5 МБ
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Имя">
              <input
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setDirty(true);
                }}
                className={inputClass}
                disabled={saving}
              />
            </Field>
            <Field label="Фамилия">
              <input
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  setDirty(true);
                }}
                className={inputClass}
                disabled={saving}
              />
            </Field>
          </div>
          <Field label="Рабочая почта">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setDirty(true);
              }}
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="Должность">
            <input
              value={position}
              onChange={(e) => {
                setPosition(e.target.value);
                setDirty(true);
              }}
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="Часовой пояс">
            <select
              value={timezone}
              onChange={(e) => {
                setTimezone(e.target.value);
                setDirty(true);
              }}
              className={inputClass}
              disabled={saving}
            >
              <option>Москва · UTC+3</option>
              <option>Калининград · UTC+2</option>
              <option>Екатеринбург · UTC+5</option>
              <option>Новосибирск · UTC+7</option>
              <option>Владивосток · UTC+10</option>
            </select>
          </Field>
        </div>

        <p className="mb-5 mt-4 text-xs text-gray-400 dark:text-gray-500">
          Видно участникам команды
        </p>

        {feedback && (
          <p
            role="status"
            className={`mb-3 rounded-lg px-3 py-2 text-sm transition-colors ${feedback.type === "ok" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"}`}
          >
            {feedback.text}
          </p>
        )}

        <button
          type="button"
          disabled={!dirty || saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? "Сохраняем..." : "Сохранить"}
        </button>
      </div>

      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] p-5 transition-colors">
          <h3 className="font-medium text-gray-900 dark:text-gray-200">
            Оформление
          </h3>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Выберите тему.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {themes.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    setDirty(true);
                  }}
                  className={`rounded-lg border-2 p-2 transition-colors ${active ? "border-indigo-500" : "border-transparent hover:border-gray-200 dark:hover:border-gray-600"}`}
                >
                  <div
                    className={`h-12 rounded-md border border-gray-200 dark:border-gray-600 ${t.box} transition-colors`}
                  />
                  <div className="mt-2 flex items-center justify-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    )}
                    {t.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] p-5 transition-colors">
          <h3 className="mb-4 font-medium text-gray-900 dark:text-gray-200">
            Уведомления
          </h3>
          <div className="space-y-4">
            {[
              ["mentions", "Упоминания и комментарии"],
              ["assigned", "Изменения назначенных мне задач"],
              ["sprint", "Итоги спринта по почте"],
            ].map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {label}
                </span>
                <Toggle
                  on={notes[key]}
                  onClick={() => {
                    setNotes((n) => ({ ...n, [key]: !n[key] }));
                    setDirty(true);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
        >
          <LogOut size={16} /> Выйти из аккаунта →
        </button>
      </div>
    </div>
  );
}
