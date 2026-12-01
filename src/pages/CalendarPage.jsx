import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { apiRequest } from "../api/api";
import { getToken } from "../services/authService";

const PRIORITY_COLORS = {
  Высокий: "#E39A2D",
  Средний: "#9299AA",
  Низкий: "#6095E8",
};

const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const addDays = (date, amount) => {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
};

const monthLabel = (date) =>
  new Intl.DateTimeFormat("ru-RU", { month: "long" }).format(date);

export default function CalendarPage({ onTaskClick }) {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [anchorDate, setAnchorDate] = useState(new Date());
  const [view, setView] = useState("week");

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
        console.error("Ошибка загрузки календаря", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const weekStart = new Date(anchorDate);
  weekStart.setDate(anchorDate.getDate() - ((anchorDate.getDay() + 6) % 7));
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index),
  );
  const monthStart = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    1,
  );
  const monthGridStart = addDays(monthStart, -((monthStart.getDay() + 6) % 7));
  const monthDays = Array.from({ length: 42 }, (_, index) =>
    addDays(monthGridStart, index),
  );
  const visibleDays = view === "week" ? weekDays : monthDays;

  const movePeriod = (direction) => {
    setAnchorDate((current) =>
      view === "week"
        ? addDays(current, direction * 7)
        : new Date(current.getFullYear(), current.getMonth() + direction, 1),
    );
  };

  const isToday = (date) => dateKey(date) === dateKey(new Date());
  const tasksForDay = (date) =>
    tasks.filter((t) => t.end_date === dateKey(date));

  const rangeLabel =
    view === "week"
      ? `${weekDays[0].getDate()}–${weekDays[6].getDate()} ${monthLabel(weekDays[0])} ${weekDays[0].getFullYear()}`
      : `${monthLabel(anchorDate)} ${anchorDate.getFullYear()}`;

  if (isLoading) {
    return (
      <div className="p-8 grid place-items-center h-full text-gray-500">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="flex min-h-full w-full bg-white dark:bg-[#17191F] transition-colors">
      <section className="min-w-0 flex-1 bg-white dark:bg-[#17191F] pb-6 text-[#252833] dark:text-gray-200 transition-all duration-200 px-8 pt-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.6px] text-gray-900 dark:text-white">
              Календарь
            </h1>
            <p className="mt-2 text-[16px] text-[#858B9B] dark:text-gray-400">
              Дедлайны задач команды — в одном календаре.
            </p>
          </div>
        </header>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => movePeriod(-1)}
              className="flex h-11 w-[58px] items-center justify-center rounded-lg border border-[#E2E5ED] dark:border-gray-700 text-[#788094] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <ChevronLeft size={21} />
            </button>
            <span className="min-w-[138px] text-center text-[14px] font-semibold text-gray-900 dark:text-gray-100">
              {rangeLabel}
            </span>
            <button
              onClick={() => movePeriod(1)}
              className="flex h-11 w-[58px] items-center justify-center rounded-lg border border-[#E2E5ED] dark:border-gray-700 text-[#788094] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <ChevronRight size={21} />
            </button>
            <button
              onClick={() => setAnchorDate(new Date())}
              className="ml-1 h-11 rounded-lg border border-[#E2E5ED] dark:border-gray-700 px-4 text-[14px] font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Сегодня
            </button>
          </div>

          <div className="flex h-11 items-center rounded-xl bg-[#F1F2F6] dark:bg-[#20232B] border border-transparent dark:border-gray-700 p-1 transition-colors">
            <button
              onClick={() => setView("month")}
              className={`h-9 rounded-lg px-5 text-[14px] transition-colors ${
                view === "month"
                  ? "bg-white dark:bg-gray-700 text-[#6C59ED] dark:text-violet-300 shadow-sm"
                  : "text-[#858B9B] dark:text-gray-400"
              }`}
            >
              Месяц
            </button>
            <button
              onClick={() => setView("week")}
              className={`h-9 rounded-lg px-5 text-[14px] transition-colors ${
                view === "week"
                  ? "bg-white dark:bg-gray-700 text-[#6C59ED] dark:text-violet-300 shadow-sm"
                  : "text-[#858B9B] dark:text-gray-400"
              }`}
            >
              Неделя
            </button>
          </div>
        </div>

        <div
          className={`grid grid-cols-7 overflow-hidden rounded-lg border border-[#E1E4EC] dark:border-gray-700 transition-colors ${
            view === "week" ? "min-h-[610px]" : ""
          }`}
        >
          {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day) => (
            <div
              key={day}
              className="border-b border-r border-[#E5E7EE] dark:border-gray-700 bg-white dark:bg-[#20232B] px-3 py-4 text-[14px] text-[#858B9B] dark:text-gray-400 transition-colors"
            >
              {day}
            </div>
          ))}

          {visibleDays.map((date) => {
            const dayTasks = tasksForDay(date);
            const outsideMonth =
              view === "month" && date.getMonth() !== anchorDate.getMonth();
            const weekend = date.getDay() === 0 || date.getDay() === 6;

            return (
              <div
                key={dateKey(date)}
                className={`border-b border-r border-[#E5E7EE] dark:border-gray-700 transition-colors ${
                  weekend
                    ? "bg-[#F7F8FA] dark:bg-[#1A1C23]"
                    : "bg-white dark:bg-[#17191F]"
                } ${isToday(date) ? "bg-[#FAF9FF] dark:bg-violet-900/10" : ""} ${
                  outsideMonth ? "text-[#B8BECA] dark:text-gray-600" : ""
                }`}
                style={{ minHeight: view === "week" ? 550 : 145 }}
              >
                <div className="flex h-[104px] flex-col px-3 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#858B9B] dark:text-gray-400">
                      {view === "week" ? monthLabel(date) + " · " : ""}
                      {date.getDate()}
                    </span>
                    {isToday(date) && (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6C59ED] text-[14px] font-semibold text-white">
                        {date.getDate()}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[13px] text-[#858B9B] dark:text-gray-500">
                    {dayTasks.length
                      ? `${dayTasks.length} ${dayTasks.length === 1 ? "задача" : "задачи"}`
                      : ""}
                  </div>
                </div>

                <div className="space-y-2 px-2.5 pb-3">
                  {dayTasks.slice(0, view === "week" ? 10 : 3).map((task) => (
                    <button
                      key={task.task_id}
                      onClick={() => onTaskClick?.(task)}
                      className="block min-h-[80px] w-full rounded-md border border-[#E2E5ED] dark:border-gray-700 bg-white dark:bg-[#20232B] px-3 py-2 text-left shadow-sm transition hover:border-[#C9C2FF] dark:hover:border-violet-500"
                    >
                      <div className="mb-1 text-[11px] text-[#858B9B] dark:text-gray-500">
                        {task.task_id}
                      </div>
                      <span className="line-clamp-2 text-[13px] text-[#292D38] dark:text-gray-200">
                        {task.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
