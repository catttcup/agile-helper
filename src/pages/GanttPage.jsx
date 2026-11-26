import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
export default function GanttPage({ tasks = {} }) {
  const [shift, setShift] = useState(0);
  const [scale, setScale] = useState("week");
  const start = add(
    new Date(new Date().setHours(0, 0, 0, 0)),
    shift * (scale === "week" ? 7 : 30),
  );
  const count = scale === "week" ? 28 : 90,
    width = scale === "week" ? 34 : 16;
  const days = Array.from({ length: count }, (_, i) => add(start, i));
  const rows = useMemo(
    () =>
      Object.entries(tasks || {}).flatMap(([status, list]) =>
        (list || []).filter((t) => t.deadline).map((t) => ({ ...t, status })),
      ),
    [tasks],
  );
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
            className="rounded-lg border border-gray-200 dark:border-gray-700 p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setShift((v) => v - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setShift(0)}
          >
            Сегодня
          </button>
          <button
            className="rounded-lg border border-gray-200 dark:border-gray-700 p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setShift((v) => v + 1)}
          >
            <ChevronRight size={18} />
          </button>
          <button
            onClick={() => setScale("week")}
            className={`rounded-lg border px-3 py-2 text-sm transition-colors ${scale === "week" ? "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800" : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"}`}
          >
            Недели
          </button>
          <button
            onClick={() => setScale("month")}
            className={`rounded-lg border px-3 py-2 text-sm transition-colors ${scale === "month" ? "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800" : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"}`}
          >
            Месяцы
          </button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 transition-colors">
        <div style={{ minWidth: 300 + count * width }}>
          <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#20232B] transition-colors">
            <div className="sticky left-0 z-10 w-72 shrink-0 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#20232B] p-3 text-xs font-semibold text-gray-500 dark:text-gray-400 transition-colors">
              Задача
            </div>
            <div className="flex">
              {days.map((d) => (
                <div
                  key={d.toISOString()}
                  style={{ width }}
                  className="shrink-0 border-r border-gray-200 dark:border-gray-700 py-3 text-center text-[10px] text-gray-500 dark:text-gray-500 transition-colors"
                >
                  {scale === "week"
                    ? d.getDate()
                    : d.getDate() === 1
                      ? new Intl.DateTimeFormat("ru-RU", {
                          month: "short",
                        }).format(d)
                      : ""}
                </div>
              ))}
            </div>
          </div>
          {rows.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-400 dark:text-gray-500">
              Нет задач с указанными дедлайнами.
            </div>
          ) : (
            rows.map((t) => {
              const due = new Date(t.deadline + "T00:00:00");
              const offset = Math.round((due - start) / 86400000);
              const left = Math.max(0, offset - 4);
              const show = offset >= 0 && offset < count;
              return (
                <div
                  key={t.id}
                  className="flex h-14 border-b border-gray-200 dark:border-gray-700 transition-colors"
                >
                  <div className="sticky left-0 z-[1] flex w-72 shrink-0 items-center gap-2 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-[#17191F] px-3 transition-colors">
                    <span className="text-[10px] text-gray-400 dark:text-gray-500">
                      {t.id}
                    </span>
                    <span className="truncate text-xs text-gray-900 dark:text-gray-200">
                      {t.title}
                    </span>
                  </div>
                  <div className="relative flex">
                    {days.map((d) => (
                      <div
                        key={d.toISOString()}
                        style={{ width }}
                        className="h-full shrink-0 border-r border-gray-100 dark:border-gray-800 transition-colors"
                      />
                    ))}
                    {show && (
                      <div
                        title={`${t.title}: ${t.deadline}`}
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
      <div className="mt-4 flex gap-4 text-xs text-gray-500 dark:text-gray-400">
        {Object.entries(STATES).map(([id, [name, color]]) => (
          <span key={id}>
            <i
              className="mr-1 inline-block h-2 w-2 rounded-sm"
              style={{ background: color }}
            />
            {name}
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
        Полосы условно показывают пять дней перед дедлайном.
      </p>
    </div>
  );
}
