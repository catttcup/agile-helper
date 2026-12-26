import { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";

export default function SearchDropdown({ tasks, onTaskClick }) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Закрываем дропдаун при клике вне его
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Собираем все задачи в один массив
  const allTasks = Object.entries(tasks || {}).flatMap(
    ([status, columnTasks]) =>
      (columnTasks || []).map((task) => ({ ...task, status })),
  );

  // Фильтруем
  const filteredTasks =
    query.trim() === ""
      ? []
      : allTasks.filter((task) => {
          const q = query.toLowerCase();
          const title = (task.title || "").toLowerCase();
          const id = String(task.id || task.task_id || "");
          return title.includes(q) || id.includes(q);
        });

  const statusNames = {
    todo: "К работе",
    inProgress: "В работе",
    review: "На проверке",
    done: "Готово",
  };

  return (
    <div className="relative w-64" ref={wrapperRef}>
      <div className="flex items-center bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-md px-3 py-1.5 transition-colors">
        <span className="absolute left-3 text-gray-400">
          <Search size={16} className="text-gray-400 dark:text-gray-500" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Поиск в проекте..."
          className="w-full bg-transparent ml-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none"
        />
        <span className="text-xs text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 px-1.5 rounded">
          ⌘ K
        </span>
      </div>

      {/* Выпадающий список */}
      {isOpen && query.trim() !== "" && (
        <div className="absolute top-full mt-1 w-full bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50">
          <div className="max-h-[60vh] overflow-y-auto p-2">
            {filteredTasks.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">
                По запросу «{query}» ничего не найдено.
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Задачи · {filteredTasks.length}
                </div>
                {filteredTasks.map((task) => (
                  <button
                    key={task.task_id || task.id}
                    onClick={() => {
                      onTaskClick(task);
                      setIsOpen(false);
                      setQuery("");
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex flex-col gap-0.5 group"
                  >
                    <span className="text-xs text-gray-400 group-hover:text-indigo-500 transition-colors">
                      {task.task_id || task.id}
                    </span>
                    <span className="font-medium text-sm text-gray-900 truncate">
                      {task.title}
                    </span>
                    <span className="text-xs text-gray-500">
                      {statusNames[task.status] || task.status} ·{" "}
                      {task.assignee || "Без исполнителя"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
