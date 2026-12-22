import { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { apiRequest } from "../api/api";
import { getToken } from "../services/authService";

const STATES = {
  todo: ["К работе", "#9299AA"],
  inProgress: ["В работе", "#D89836"],
  review: ["На проверке", "#9A8CF1"],
  done: ["Готово", "#3E9C7A"],
};

const add = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export default function GanttPage() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [shift, setShift] = useState(0);
  const [scale, setScale] = useState("week");
  const ganttRef = useRef(null);
  const todayRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const project = JSON.parse(
          localStorage.getItem("agile-helper-selected-project") || "null",
        );
        if (!project) return;
        const token = getToken();
        const data = await apiRequest(
          `/api/projects/${project.project_id}/timeline`,
          { token },
        );
        setTasks(data || []);
      } catch (err) {
        console.error("Ошибка загрузки таймлайна", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const start = add(
    new Date(new Date().setHours(0, 0, 0, 0)),
    shift * (scale === "week" ? 7 : 30),
  );
  const count = scale === "week" ? 28 : 90;
  const width = scale === "week" ? 34 : 16;
  const days = Array.from({ length: count }, (_, i) => add(start, i));

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
        <div className="h-64 bg-gray-100 dark:bg-[#20232B] rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-white dark:bg-[#17191F] px-6 py-6 transition-colors">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Диаграмма Ганта
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Сроки и последовательность задач проекта.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShift((v) => v - 1)}
            className="p-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => {
              setShift(0);
              setTimeout(() => {
                if (todayRef.current) {
                  todayRef.current.scrollIntoView({
                    behavior: "smooth",
                    inline: "center",
                  });
                }
              }, 100);
            }}
            className="px-3 py-2 text-sm border rounded-lg"
          >
            Сегодня
          </button>
          <button
            onClick={() => setShift((v) => v + 1)}
            className="p-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <ChevronRight size={18} />
          </button>
          <button
            onClick={() => setScale("week")}
            className={`px-3 py-2 text-sm border rounded-lg ${scale === "week" ? "bg-violet-50 text-violet-700" : ""}`}
          >
            Недели
          </button>
          <button
            onClick={() => setScale("month")}
            className={`px-3 py-2 text-sm border rounded-lg ${scale === "month" ? "bg-violet-50 text-violet-700" : ""}`}
          >
            Месяцы
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border dark:border-gray-700">
        <div style={{ minWidth: 300 + count * width }}>
          <div className="flex border-b bg-gray-50 dark:bg-[#20232B] dark:border-gray-700">
            <div className="sticky left-0 z-10 w-72 shrink-0 border-r p-3 text-xs font-semibold dark:border-gray-700">
              Задача
            </div>
            <div className="flex flex-col">
              {/* Подписи месяцев (для режима "week") */}
              {scale === "week" && (
                <div className="flex border-b dark:border-gray-700">
                  {days.map((d, i) => {
                    const isFirstDayOfMonth = d.getDate() === 1;
                    return (
                      <div
                        key={`month-${i}`}
                        style={{ width }}
                        className={`shrink-0 py-1 text-center text-[9px] text-gray-500 dark:text-gray-400 ${
                          isFirstDayOfMonth
                            ? "border-r dark:border-gray-700 font-semibold"
                            : ""
                        }`}
                      >
                        {isFirstDayOfMonth
                          ? new Intl.DateTimeFormat("ru-RU", {
                              month: "short",
                            }).format(d)
                          : ""}
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Дни */}
              <div className="flex">
                {days.map((d) => {
                  const isToday =
                    d.toDateString() === new Date().toDateString();
                  const isFirstDayOfMonth = d.getDate() === 1;
                  const isFirstDayOfWeek = d.getDay() === 1;
                  const showBorder = scale === "week" || isFirstDayOfMonth;
                  return (
                    <div
                      key={d.toISOString()}
                      ref={isToday ? todayRef : null}
                      style={{ width }}
                      className={`shrink-0 py-3 text-center text-[10px] ${
                        showBorder ? "border-r dark:border-gray-700" : ""
                      } ${
                        isToday
                          ? "bg-violet-100 dark:bg-violet-900/30 font-semibold text-violet-700 dark:text-violet-300"
                          : ""
                      } ${scale === "week" && isFirstDayOfWeek ? "font-semibold" : ""}`}
                    >
                      {scale === "week"
                        ? d.getDate()
                        : isFirstDayOfMonth
                          ? new Intl.DateTimeFormat("ru-RU", {
                              month: "short",
                            }).format(d)
                          : ""}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              Нет задач с указанными сроками. Создайте задачу на доске.
            </div>
          ) : (
            tasks.map((t) => {
              const due = new Date((t.end_date || t.start_date) + "T00:00:00");
              const offset = Math.round((due - start) / 86400000);
              const left = Math.max(0, offset - 4);
              const show = offset >= 0 && offset < count;
              return (
                <div
                  key={t.task_id}
                  className="flex h-14 border-b dark:border-gray-800"
                >
                  <div className="sticky left-0 z-[1] flex w-72 shrink-0 items-center gap-2 border-r bg-white dark:bg-[#17191F] px-3 dark:border-gray-700">
                    <span className="text-[10px] text-gray-400">
                      {t.task_id}
                    </span>
                    <span className="truncate text-xs text-gray-900 dark:text-gray-200">
                      {t.title}
                    </span>
                  </div>
                  <div className="relative flex">
                    {days.map((d) => {
                      const isToday =
                        d.toDateString() === new Date().toDateString();
                      const isFirstDayOfMonth = d.getDate() === 1;
                      const showBorder = scale === "week" || isFirstDayOfMonth;
                      return (
                        <div
                          key={d.toISOString()}
                          style={{ width }}
                          className={`h-full shrink-0 ${
                            showBorder
                              ? "border-r border-gray-100 dark:border-gray-800"
                              : ""
                          } ${isToday ? "bg-violet-50 dark:bg-violet-900/20" : ""}`}
                        />
                      );
                    })}
                    {show && (
                      <div
                        title={`${t.title}: ${t.start_date} — ${t.end_date}`}
                        className="absolute top-4 h-6 rounded opacity-85"
                        style={{
                          left: left * width,
                          width: Math.max(
                            width,
                            Math.min(5, count - left) * width,
                          ),
                          background: STATES[t.status]?.[1] || "#9299AA",
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
