import { useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  ChevronRight,
  Layers,
  Plus,
  MoreHorizontal,
  X,
  Pencil,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/api";
import { getToken } from "../services/authService";
import {
  normalizePriority,
  priorityToBackend,
  PRIORITY_ORDER,
} from "../utils/priority";

const STATUSES = [
  { id: "todo", label: "К работе", color: "#9299AA" },
  { id: "inProgress", label: "В работе", color: "#D89836" },
  { id: "review", label: "На проверке", color: "#9A8CF1" },
  { id: "done", label: "Готово", color: "#3E9C7A" },
];

const INITIAL_EPICS = [
  { id: "workspace", name: "Рабочее пространство" },
  { id: "auth", name: "Авторизация" },
  { id: "notifications", name: "Уведомления" },
];

const EMPTY_TASK = {
  title: "",
  description: "",
  priority: "Средний",
  points: 3,
  assignee: "",
  labels: [],
  deadline: "",
  sprintId: "1",
};

const DEFAULT_PEOPLE = ["АК", "МС", "ДК"];

function getStatus(tasks, taskId) {
  return (
    Object.keys(tasks).find((status) =>
      tasks[status].some((task) => task.id === taskId),
    ) || "todo"
  );
}

function createTaskId(tasks) {
  const numbers = Object.values(tasks)
    .flat()
    .map((task) => Number(task.id?.match(/PLT-(\d+)/)?.[1] || 0));
  return `PLT-${Math.max(120, ...numbers) + 1}`;
}

export default function BacklogPage({
  tasks = {},
  onTasksChange,
  onOpenTask,
  onOpenBoard,
}) {
  const [epics, setEpics] = useState(INITIAL_EPICS);
  const [search, setSearch] = useState("");
  const [assignee, setAssignee] = useState("");
  const [priority, setPriority] = useState("");
  const [label, setLabel] = useState("");
  const [groupBy, setGroupBy] = useState("epic");
  const [collapsed, setCollapsed] = useState({});
  const [creating, setCreating] = useState(false);
  const [creatingEpic, setCreatingEpic] = useState(false);
  const [editing, setEditing] = useState(null);
  const [epicName, setEpicName] = useState("");
  const [activeEpic, setActiveEpic] = useState("workspace");
  const [form, setForm] = useState(EMPTY_TASK);
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverEpic, setDragOverEpic] = useState(null);
  const [filterSprint, setFilterSprint] = useState("1");
  const [openSprintFilter, setOpenSprintFilter] = useState(false);

  const navigate = useNavigate();

  const allTasks = useMemo(
    () =>
      Object.entries(tasks).flatMap(([status, items]) =>
        (items || []).map((task, index) => ({
          ...task,
          id: task.id || task.task_id, //
          status,
          epicId: task.epicId || "workspace",
          order: task.order ?? index,
          priority: normalizePriority(task.priority),
          sprintId: String(task.sprintId || task.sprint_id || "1"),
        })),
      ),
    [tasks],
  );

  const filteredTasks = allTasks.filter((task) => {
    const query = search.trim().toLowerCase();
    const taskIdStr = String(task.id || task.task_id || "");
    return (
      (!query ||
        task.title?.toLowerCase().includes(query) ||
        taskIdStr.toLowerCase().includes(query)) &&
      (!assignee || task.assignee === assignee) &&
      (!priority || task.priority === priority) &&
      (!label || task.labels?.includes(label)) &&
      (filterSprint === "all" || String(task.sprintId) === String(filterSprint))
    );
  });

  const totalPoints = filteredTasks.reduce(
    (sum, task) => sum + Number(task.points || 0),
    0,
  );

  const people = [
    ...new Set(allTasks.map((task) => task.assignee).filter(Boolean)),
  ];
  const labels = [...new Set(allTasks.flatMap((task) => task.labels || []))];

  function updateTasks(updater) {
    if (!onTasksChange) return;
    onTasksChange((previous) => {
      const next = updater(previous);
      return next;
    });
  }

  async function createTask() {
    if (!form.title.trim()) return;

    try {
      const token = getToken();
      const project = JSON.parse(
        localStorage.getItem("agile-helper-selected-project") || "null",
      );

      // Отправляем POST на бэкенд с правильными полями
      const createdTask = await apiRequest("/api/tasks", {
        method: "POST",
        token,
        body: {
          title: form.title.trim(),
          description: form.description || "",
          status: "todo", // Колонка "К работе"
          priority: priorityToBackend(form.priority),
          points: Number(form.points) || 0,
          assignee: form.assignee || "АК",
          sprint_id: Number(form.sprintId) || 1,
          due_date: form.deadline || null,
          project_id: project?.project_id || project?.id || null,
        },
      });

      // Добавляем созданную задачу в локальный стейт
      const taskWithMeta = {
        ...createdTask,
        id: createdTask.task_id || createdTask.id,
        epicId: activeEpic,
        order: Date.now(),
        status: "todo",
      };

      updateTasks((previous) => ({
        ...previous,
        todo: [taskWithMeta, ...(previous.todo || [])],
      }));

      setForm(EMPTY_TASK);
      setCreating(false);
    } catch (err) {
      console.error("Не удалось создать задачу:", err);
      alert(`Ошибка: ${err.message}`);
    }
  }

  async function saveTask() {
    if (!editing || !form.title.trim()) return;

    try {
      const token = getToken();
      const taskId = editing.task_id || editing.id;

      // Отправляем PATCH на бэкенд
      await apiRequest(`/api/tasks/${taskId}`, {
        method: "PATCH",
        token,
        body: {
          title: form.title.trim(),
          description: form.description || "",
          priority: priorityToBackend(form.priority),
          points: Number(form.points) || 0,
          assignee: form.assignee || "АК",
          due_date: form.deadline || null,
          sprint_id: Number(form.sprintId) || 1,
        },
      });

      // Обновляем локальный стейт
      updateTasks((previous) => ({
        ...previous,
        [editing.status]: (previous[editing.status] || []).map((task) =>
          (task.task_id || task.id) === taskId
            ? {
                ...task,
                ...form,
                title: form.title.trim(),
                deadline: form.deadline || null,
                epicId: activeEpic,
                priority: priorityToBackend(form.priority),
              }
            : task,
        ),
      }));

      setEditing(null);
      setForm(EMPTY_TASK);
    } catch (err) {
      console.error("Не удалось сохранить задачу:", err);
      alert(`Ошибка: ${err.message}`);
    }
  }

  function startEditing(task) {
    setEditing(task);
    setActiveEpic(task.epicId || "workspace");
    setForm({
      ...EMPTY_TASK,
      ...task,
      deadline: task.deadline || "",
    });
  }

  function createEpic() {
    if (!epicName.trim()) return;
    const epic = {
      id: `epic-${Date.now()}`,
      name: epicName.trim(),
    };
    setEpics((previous) => [...previous, epic]);
    setActiveEpic(epic.id);
    setEpicName("");
    setCreatingEpic(false);
  }

  async function moveTask(taskId, targetEpic) {
    // Локальное обновление
    updateTasks((previous) => {
      const next = Object.fromEntries(
        Object.entries(previous).map(([status, items]) => [
          status,
          items.map((task) =>
            task.id === taskId ? { ...task, epicId: targetEpic } : task,
          ),
        ]),
      );
      return next;
    });

    // Отправляем PATCH на бэкенд
    try {
      const token = getToken();
      const task = Object.values(tasks)
        .flat()
        .find((t) => t.id === taskId || t.task_id === taskId);
      if (!task) return;
      const realTaskId = task.task_id || task.id;
      await apiRequest(`/api/tasks/${realTaskId}`, {
        method: "PATCH",
        token,
        body: { epic_id: targetEpic },
      });
    } catch (err) {
      console.error("Не удалось переместить задачу:", err);
    }
  }

  async function reorderTask(taskId, targetId) {
    if (!taskId || !targetId || taskId === targetId) return;

    // Находим текущий статус и индексы
    const currentStatus = Object.keys(tasks).find((status) =>
      tasks[status].some((t) => t.id === taskId || t.task_id === taskId),
    );
    if (!currentStatus) return;

    const items = tasks[currentStatus];
    const fromIndex = items.findIndex(
      (t) => t.id === taskId || t.task_id === taskId,
    );
    const toIndex = items.findIndex(
      (t) => t.id === targetId || t.task_id === targetId,
    );

    if (fromIndex === -1 || toIndex === -1) return;

    // Вычисляем новый порядок
    const newItems = [...items];
    const [moved] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, moved);
    const newPosition = newItems.findIndex(
      (t) => t.id === taskId || t.task_id === taskId,
    );

    // Локальное обновление
    updateTasks((previous) => {
      const next = Object.fromEntries(
        Object.entries(previous).map(([status, items]) => [status, [...items]]),
      );
      const fromStatus = getStatus(next, taskId);
      const toStatus = getStatus(next, targetId);
      if (fromStatus !== toStatus) return previous;
      const items = next[fromStatus];
      const fromIndex = items.findIndex(
        (task) => task.id === taskId || task.task_id === taskId,
      );
      const toIndex = items.findIndex(
        (task) => task.id === targetId || task.task_id === targetId,
      );
      const [moved] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, moved);
      return next;
    });

    // Отправляем PATCH на бэкенд
    try {
      const token = getToken();
      const realTaskId = moved.task_id || moved.id;
      await apiRequest(`/api/tasks/${realTaskId}`, {
        method: "PATCH",
        token,
        body: { position: newPosition },
      });
    } catch (err) {
      console.error("Не удалось сохранить порядок:", err);
    }
  }

  function openQuickCreate(epicId) {
    setActiveEpic(epicId);
    setForm(EMPTY_TASK);
    setCreating(true);
  }

  const grouped =
    groupBy === "epic"
      ? epics.map((epic) => ({
          id: epic.id,
          title: epic.name,
          tasks: filteredTasks.filter((task) => task.epicId === epic.id),
        }))
      : STATUSES.map((status) => ({
          id: status.id,
          title: status.label,
          tasks: filteredTasks.filter((task) => task.status === status.id),
        }));

  function TaskRow({ task }) {
    const status = STATUSES.find((item) => item.id === task.status);
    return (
      <div
        draggable
        onDragStart={() => setDraggedId(task.id)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={() => {
          if (draggedId) reorderTask(draggedId, task.id);
          setDraggedId(null);
        }}
        onDragEnd={() => setDraggedId(null)}
        className={`group grid grid-cols-[20px_20px_75px_minmax(0,1fr)_100px_50px_70px] items-center gap-2 border-b border-gray-100 dark:border-gray-800 px-3 py-3 text-sm hover:bg-violet-50/40 dark:hover:bg-gray-800/50 transition-colors ${
          draggedId === task.id ? "opacity-40" : ""
        }`}
      >
        <span
          title="Перетащите, чтобы изменить порядок задачи"
          className="cursor-grab text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          ⠿
        </span>{" "}
        <input
          type="checkbox"
          checked={task.status === "done"}
          onChange={(event) => {
            const nextStatus = event.target.checked ? "done" : "todo";
            updateTasks((previous) => {
              const next = Object.fromEntries(
                Object.entries(previous).map(([status, items]) => [
                  status,
                  items.filter((item) => item.id !== task.id),
                ]),
              );
              next[nextStatus] = [
                ...(next[nextStatus] || []),
                { ...task, status: undefined },
              ];
              return next;
            });
          }}
          className="accent-violet-600 dark:bg-[#20232B] dark:border-gray-600"
        />
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {task.id}
        </span>
        <div className="flex items-center gap-1 min-w-0">
          <button
            onClick={() => onOpenTask?.(task)}
            className="flex items-center gap-1 truncate text-left text-gray-800 dark:text-gray-200 hover:text-violet-700 dark:hover:text-violet-400 transition-colors min-w-0"
            title="Открыть карточку задачи"
          >
            <span
              className="mr-1 inline-block h-2 w-2 rounded-full shrink-0"
              style={{ background: status?.color || "#9299AA" }}
            />
            <span className="truncate">{task.title}</span>
          </button>
          <button
            onClick={() => startEditing(task)}
            title="Быстро редактировать"
            className="opacity-0 group-hover:opacity-100 text-gray-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shrink-0"
          >
            <Pencil size={14} />
          </button>
        </div>
        <span className="truncate text-xs text-gray-500 dark:text-gray-400">
          {task.labels?.[0] || "—"}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          ◇ {task.points || 0}
        </span>
        <div className="flex items-center justify-end gap-1">
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {task.assignee || "—"}
          </span>
          <button
            onClick={() => startEditing(task)}
            title="Редактировать задачу"
            className="text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors p-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <MoreHorizontal size={14} />
          </button>
        </div>
      </div>
    );
  }

  function EpicHeader({ group }) {
    const isCollapsed = collapsed[group.id];
    const isActive = activeEpic === group.id;
    const isDragOver = dragOverEpic === group.id;

    return (
      <div
        onClick={() => setActiveEpic(group.id)}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setDragOverEpic(group.id);
        }}
        onDragLeave={() => setDragOverEpic(null)}
        onDrop={(event) => {
          event.preventDefault();
          if (draggedId) {
            moveTask(draggedId, group.id);
            setDraggedId(null);
          }
          setDragOverEpic(null);
        }}
        className={`flex items-center gap-2 rounded-lg px-3 py-3 border transition-colors cursor-pointer ${
          isDragOver
            ? "bg-violet-100 dark:bg-violet-900/40 border-violet-500 ring-2 ring-violet-300 dark:ring-violet-700"
            : isActive
              ? "bg-violet-50 dark:bg-violet-900/20 border-violet-300 dark:border-violet-700"
              : "bg-gray-50 dark:bg-[#20232B] border-transparent dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
        }`}
      >
        <button
          onClick={(event) => {
            event.stopPropagation();
            setCollapsed((previous) => ({
              ...previous,
              [group.id]: !previous[group.id],
            }));
          }}
          className="text-gray-400 dark:text-gray-500"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
        <Layers
          size={14}
          className={
            isActive ? "text-violet-600" : "text-gray-400 dark:text-gray-500"
          }
        />
        <strong className="text-xs text-gray-800 dark:text-gray-200">
          {group.title}
        </strong>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {group.tasks.length} задач ·{" "}
          {group.tasks.reduce((sum, task) => sum + Number(task.points || 0), 0)}{" "}
          SP
        </span>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={(event) => {
              event.stopPropagation();
              openQuickCreate(group.id);
            }}
            className="text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
            title="Добавить задачу"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-white dark:bg-[#17191F] px-7 py-6 transition-colors">
      {/* Шапка */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Бэклог
          </h1>
          <span className="rounded bg-gray-100 dark:bg-[#20232B] px-2 py-1 text-xs text-gray-500 dark:text-gray-400 border border-transparent dark:border-gray-700 transition-colors">
            {filteredTasks.length} задач · {totalPoints} SP
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCreatingEpic(true)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <Layers size={16} /> Новый эпик
          </button>
          <button
            onClick={() => openQuickCreate(activeEpic)}
            className="flex items-center gap-2 rounded-lg bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white hover:bg-[#5a4bcf] transition-colors"
          >
            <Plus size={16} /> Создать задачу
          </button>
        </div>
      </div>

      {/* Фильтры */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по задачам..."
              className="w-64 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] py-2 pl-9 pr-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-violet-400 dark:focus:border-violet-500 transition-colors"
            />
          </div>
          <select
            value={assignee}
            onChange={(event) => setAssignee(event.target.value)}
            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors"
          >
            <option value="">Исполнитель</option>
            {people.map((person) => (
              <option key={person}>{person}</option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors"
          >
            <option value="">Приоритет</option>
            {PRIORITY_ORDER.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <div className="relative">
            <button
              onClick={() => setOpenSprintFilter(!openSprintFilter)}
              className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Спринт:{" "}
              {filterSprint === "1"
                ? "Спринт 1"
                : filterSprint === "2"
                  ? "Спринт 2"
                  : `Спринт ${filterSprint}`}{" "}
              ▼
            </button>
            {openSprintFilter && (
              <div className="absolute top-full left-0 mt-1 w-40 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 py-1">
                <button
                  onClick={() => {
                    setFilterSprint("all");
                    setOpenSprintFilter(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                    filterSprint === "all"
                      ? "text-indigo-600 dark:text-indigo-400 font-medium"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  Все спринты
                </button>
                {["1", "2", "3", "4", "5"].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setFilterSprint(s);
                      setOpenSprintFilter(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      filterSprint === s
                        ? "text-indigo-600 dark:text-indigo-400 font-medium"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Спринт {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <select
          value={groupBy}
          onChange={(event) => setGroupBy(event.target.value)}
          className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#20232B] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors"
        >
          <option value="epic">Группировать: эпик</option>
          <option value="status">Группировать: статус</option>
        </select>
      </div>

      {/* Плашка спринта */}
      <div className="mb-5 flex items-center justify-between rounded-xl bg-gray-50 dark:bg-[#20232B] px-4 py-4 border border-transparent dark:border-gray-700 transition-colors">
        <div className="flex items-center gap-3">
          <span className="text-violet-500">◉</span>
          <strong className="text-sm text-gray-900 dark:text-white">
            {filterSprint === "all" ? "Все спринты" : `Спринт ${filterSprint}`}
          </strong>
          <span className="text-xs text-emerald-600 dark:text-emerald-400">
            {filterSprint === "1"
              ? "Активен"
              : filterSprint === "all"
                ? "Все"
                : ""}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {
              filteredTasks.filter(
                (task) =>
                  task.sprintId === filterSprint || filterSprint === "all",
              ).length
            }{" "}
            задач
          </span>
        </div>
        <button
          onClick={() => navigate("/")}
          className="text-sm text-violet-500 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
        >
          Открыть доску →
        </button>
      </div>

      {/* Список эпиков/статусов */}
      <div className="overflow-hidden rounded-xl">
        {grouped.map((group) => (
          <section key={group.id} className="mb-3">
            <EpicHeader group={group} />
            {!collapsed[group.id] && (
              <div>
                {group.tasks.map((task) => (
                  <TaskRow key={task.task_id || task.id} task={task} /> // <-- БЫЛО key={task.id}
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Модалка создания/редактирования задачи */}
      {(creating || editing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#20232B] p-6 shadow-xl border border-transparent dark:border-gray-700 transition-colors">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {editing ? "Редактировать задачу" : "Новая задача"}
                </h2>
                {editing && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    Измените поля и нажмите «Сохранить»
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <input
                autoFocus
                value={form.title}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                placeholder="Название задачи"
                className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400"
              />
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                placeholder="Описание"
                rows={3}
                className="resize-none rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={activeEpic}
                  onChange={(event) => setActiveEpic(event.target.value)}
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors"
                >
                  {epics.map((epic) => (
                    <option key={epic.id} value={epic.id}>
                      {epic.name}
                    </option>
                  ))}
                </select>
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      priority: event.target.value,
                    }))
                  }
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors"
                >
                  {["Высокий", "Средний", "Низкий"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  value={form.points}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      points: Number(event.target.value),
                    }))
                  }
                  placeholder="Story Points"
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400"
                />
                <select
                  value={form.assignee}
                  onChange={(event) => {
                    const val = event.target.value;
                    if (val === "__custom__") {
                      const name = prompt("Введите имя исполнителя:");
                      if (name?.trim()) {
                        setForm((previous) => ({
                          ...previous,
                          assignee: name.trim(),
                        }));
                      }
                    } else {
                      setForm((previous) => ({
                        ...previous,
                        assignee: val,
                      }));
                    }
                  }}
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400"
                >
                  <option value="">— Не назначен —</option>
                  {people.length > 0
                    ? people.map((person) => (
                        <option key={person} value={person}>
                          {person}
                        </option>
                      ))
                    : DEFAULT_PEOPLE.map((person) => (
                        <option key={person} value={person}>
                          {person}
                        </option>
                      ))}
                  <option value="__custom__">+ Другой исполнитель...</option>
                </select>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      deadline: event.target.value,
                    }))
                  }
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400 dark:[color-scheme:dark]"
                />
                <input
                  value={form.sprintId}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      sprintId: event.target.value,
                    }))
                  }
                  placeholder="Спринт"
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    setCreating(false);
                    setEditing(null);
                  }}
                  className="rounded-lg border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={editing ? saveTask : createTask}
                  disabled={!form.title.trim()}
                  className="rounded-lg bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-[#5a4bcf] transition-colors"
                >
                  {editing ? "Сохранить" : "Создать задачу"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модалка создания эпика */}
      {creatingEpic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#20232B] p-6 shadow-xl border border-transparent dark:border-gray-700 transition-colors">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Новый эпик
            </h2>
            <input
              autoFocus
              value={epicName}
              onChange={(event) => setEpicName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") createEpic();
              }}
              placeholder="Название эпика"
              className="mb-4 w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1A1C23] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 transition-colors outline-none focus:border-violet-400"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCreatingEpic(false)}
                className="rounded-lg border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={createEpic}
                disabled={!epicName.trim()}
                className="rounded-lg bg-[#6c5ce7] px-4 py-2 text-sm text-white disabled:opacity-40 hover:bg-[#5a4bcf] transition-colors"
              >
                Создать эпик
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
