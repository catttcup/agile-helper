import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

function Brand() {
  return (
    <div className="flex items-center gap-2 text-xl font-semibold text-gray-900">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-600 text-white">
        ◇
      </span>
      Ржомба
    </div>
  );
}
function AuthAside() {
  return (
    <aside className="hidden min-h-screen flex-col justify-between bg-gray-50 px-10 py-10 lg:flex xl:px-16">
      <Brand />
      <div className="mx-auto w-full max-w-xl">
        <p className="mb-5 text-xs font-bold uppercase tracking-wide text-violet-600">
          Меньше шума. Больше движения.
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-gray-900 xl:text-5xl">
          Общий фокус.
          <br />
          Заметный прогресс.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-7 text-gray-500">
          Задачи, команда и следующий большой запуск — в одном спокойном рабочем
          пространстве.
        </p>
        <div className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between text-sm font-semibold">
            <span>Запуск платформы</span>
            <span className="font-normal text-gray-400">Спринт 12</span>
          </div>
          {[
            "Библиотека компонентов",
            "Фильтры на доске",
            "Вход через Google",
          ].map((x, i) => (
            <div key={x} className="mb-4 flex items-center gap-3 text-sm">
              <span
                className={i === 0 ? "text-emerald-600" : "text-violet-600"}
              >
                {i === 0 ? "✓" : "○"}
              </span>
              <span className="flex-1">{x}</span>
              <span className="text-xs text-gray-400">
                {i === 0 ? "Готово" : i === 1 ? "В работе" : "К работе"}
              </span>
            </div>
          ))}
          <div className="mt-5 h-1 rounded-full bg-gray-100">
            <div className="h-1 w-2/3 rounded-full bg-violet-600" />
          </div>
          <p className="mt-5 text-xs text-gray-400">
            Одна команда. Понятный ритм.
          </p>
        </div>
      </div>
      <p className="text-xs text-gray-400">
        © 2026 Ржомба · Создано для команд, которые делают
      </p>
    </aside>
  );
}
export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      await loginUser({ email, password });
      navigate("/projects", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(420px,42%)_1fr]">
      <AuthAside />
      <main className="flex min-h-screen flex-col px-6 py-8 sm:px-10 lg:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Brand />
          </div>
          <p className="text-sm text-gray-500">
            Ещё нет аккаунта?{" "}
            <Link className="ml-2 font-medium text-violet-600" to="/register">
              Создать аккаунт →
            </Link>
          </p>
        </div>
        <div className="my-auto flex w-full justify-center py-14">
          <div className="w-full max-w-md">
            <h2 className="text-3xl font-semibold tracking-tight text-gray-900">
              С возвращением
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Войдите, чтобы продолжить работу с командой.
            </p>
            <button
              type="button"
              onClick={() =>
                setNotice(
                  "Вход через Google подключим вместе с серверной авторизацией.",
                )
              }
              className="mt-7 flex h-11 w-full items-center justify-center rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50"
            >
              ◯　Продолжить с Google
            </button>
            <div className="my-7 flex items-center gap-4 text-xs text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              или через почту
              <span className="h-px flex-1 bg-gray-200" />
            </div>
            <form onSubmit={submit} className="space-y-5">
              <label className="block text-sm font-medium text-gray-800">
                Рабочая почта
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-2 h-11 w-full rounded-lg border border-gray-200 px-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </label>
              <label className="block text-sm font-medium text-gray-800">
                Пароль
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="mt-2 h-11 w-full rounded-lg border border-gray-200 px-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </label>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-500">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="accent-violet-600"
                  />
                  Запомнить меня
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      "Восстановление пароля появится после подключения API.",
                    )
                  }
                  className="text-violet-600"
                >
                  Забыли пароль?
                </button>
              </div>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                >
                  {error}
                </p>
              )}
              {notice && (
                <p
                  role="status"
                  className="rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-700"
                >
                  {notice}
                </p>
              )}
              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-violet-600 text-sm font-medium text-white hover:bg-violet-700"
              >
                Войти в Контур
              </button>
            </form>
            {/* <p className="mt-6 text-center text-xs text-gray-400">
              Демо-режим: сначала зарегистрируйте аккаунт на этом устройстве.
            </p> */}
          </div>
        </div>
        <footer className="flex justify-center gap-6 text-xs text-gray-400">
          <span>Помощь</span>
          <span>Конфиденциальность</span>
          <span>Русский⌄</span>
        </footer>
      </main>
    </div>
  );
}
