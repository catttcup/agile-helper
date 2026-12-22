import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSession, clearSession } from "../services/authService";
import { createProject, getProjects } from "../services/projectsService";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  // Загрузка проектов с бэкенда
  useEffect(() => {
    async function loadProjects() {
      setLoading(true);
      try {
        const token = getToken();
        if (!token) return;
        const data = await apiRequest("/api/projects", { token });
        setProjects(data || []);
      } catch (err) {
        console.error("Не удалось загрузить проекты", err);
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      const p = await createProject({ name, description });
      setProjects((prev) => [...prev, p]);
      setName("");
      setDescription("");
      setShowCreate(false);
      localStorage.setItem("agile-helper-selected-project", JSON.stringify(p));
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  function open(p) {
    localStorage.setItem("agile-helper-selected-project", JSON.stringify(p));
    navigate("/");
  }

  function logout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f7f8fc] dark:bg-[#17191F] grid place-items-center text-gray-500">
        Загрузка проектов...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] dark:bg-[#17191F] px-5 py-8 sm:px-8 lg:px-12 transition-colors">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Рабочее пространство
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
              Выберите проект
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Здравствуйте{session?.name ? `, ${session.name}` : ""}. Продолжим
              работу?
            </p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Выйти
          </button>
        </div>
        <section className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] p-5 shadow-sm sm:p-8 transition-colors">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Проекты Studio team
            </h2>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {projects.length} проектов
            </span>
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="⌕　Найти проект..."
            className="mt-5 h-12 w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-4 text-gray-900 dark:text-gray-100 outline-none focus:border-violet-500 transition-colors"
          />
          <div className="mt-8">
            <p className="mb-4 text-sm font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Все проекты
            </p>
            <div className="space-y-3">
              {filtered.map((p) => (
                <div
                  key={p.project_id}
                  className="group flex flex-col gap-3 rounded-xl bg-gray-50 dark:bg-[#1A1C23] p-4 transition hover:bg-violet-50 dark:hover:bg-violet-900/20 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <button
                    onClick={() => open(p)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-gray-700 dark:bg-[#20232B] dark:text-gray-300">
                      ◇
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-gray-900 dark:text-gray-200">
                        {p.name}
                      </span>
                      <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400">
                        {p.taskCount ?? 0} задач · {p.memberCount ?? 1} участник
                      </span>
                      {p.description && (
                        <span className="mt-1 block truncate text-xs text-gray-400 dark:text-gray-500">
                          {p.description}
                        </span>
                      )}
                    </span>
                  </button>
                  <button
                    onClick={() => open(p)}
                    className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#20232B] px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-violet-300 transition-colors"
                  >
                    Открыть →
                  </button>
                </div>
              ))}
              {!filtered.length && (
                <p className="rounded-xl bg-gray-50 dark:bg-[#1A1C23] p-5 text-sm text-gray-500 dark:text-gray-400">
                  Проекты не найдены. Создайте новый.
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-gray-600 font-medium text-gray-800 dark:text-gray-200 hover:border-violet-300 transition-colors"
          >
            <span className="text-xl text-gray-500">＋</span>Создать проект
          </button>
          {showCreate && (
            <form
              onSubmit={create}
              className="mt-5 rounded-xl border border-violet-100 dark:border-violet-900 bg-violet-50/50 dark:bg-violet-900/10 p-5 transition-colors"
            >
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Новый проект
              </h3>
              <label className="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Название проекта
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Например, Платформа 2.0"
                  className="mt-2 h-11 w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 text-gray-900 dark:text-gray-100 outline-none focus:border-violet-500 transition-colors"
                />
              </label>
              <label className="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Описание{" "}
                <span className="font-normal text-gray-400">
                  (необязательно)
                </span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Кратко о проекте"
                  className="mt-2 w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-gray-900 dark:text-gray-100 outline-none focus:border-violet-500 transition-colors"
                />
              </label>
              {error && (
                <p className="mt-3 text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg px-4 py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 transition-colors"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors"
                >
                  Создать и открыть
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
