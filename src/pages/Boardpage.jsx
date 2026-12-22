import {
  User,
  BarChart3,
  Tag,
  RefreshCw,
  Check,
  Inbox,
  Plus,
} from "lucide-react";
import CreateTaskModal from "../components/CreateTaskModal";
import TaskDetailSheet from "../components/task/TaskDetailSheet";
import { apiRequest } from "../api/api";
import { getToken } from "../services/authService";
import { getInitials, getAvatarColor } from "../utils/avatar";
import { normalizePriority, PRIORITY_COLORS } from "../utils/priority";
import { useState, useEffect } from "react";

const sprints = [
  { id: "1", name: "Спринт 1" },
  { id: "2", name: "Спринт 2" },
  { id: "3", name: "Спринт 3" },
  { id: "4", name: "Спринт 4" },
  { id: "5", name: "Спринт 5" },
];

export default function BoardPage({
  onOpenAIWithTask,
  tasks,
  setTasks,
  externalSelectedTask,
  onCloseExternalTask,
  onRefreshTasks,
}) {
  const [currentSprint, setCurrentSprint] = useState("1");
  const [filterAssignee, setFilterAssignee] = useState(null);
  const [filterPriority, setFilterPriority] = useState(null);
  const [filterLabel, setFilterLabel] = useState(null);
  const [viewMode, setViewMode] = useState("scrum");
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [targetColumn, setTargetColumn] = useState("todo");
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [openFilter, setOpenFilter] = useState(null); // какой фильтр открыт: 'assignee' | 'priority' | 'label' | 'sprint' | null
  const [openSprintList, setOpenSprintList] = useState(false);

  useEffect(() => {
    if (externalSelectedTask) {
      setSelectedTask(externalSelectedTask);
    }
  }, [externalSelectedTask]);

  useEffect(() => {
    function handleClickOutside() {
      setOpenFilter(null);
      setOpenSprintList(false);
    }
    if (openFilter || openSprintList) {
      setTimeout(
        () => document.addEventListener("click", handleClickOutside),
        0,
      );
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [openFilter, openSprintList]);
  // --- Drag & Drop ---
  const handleDragStart = (e, taskId) => {
    console.log("Взяли:", taskId); // Для проверки
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetColumnId) => {
    console.log("Бросили в:", targetColumnId);
    e.preventDefault();
    if (!draggedTaskId) return;

    // 1. Ищем исходную колонку
    const sourceColumn = Object.keys(tasks).find((col) =>
      tasks[col].find(
        (t) => t.id === draggedTaskId || t.task_id === draggedTaskId,
      ),
    );

    if (!sourceColumn || sourceColumn === targetColumnId) {
      setDraggedTaskId(null);
      return;
    }

    // 2. Находим саму задачу
    const task = tasks[sourceColumn].find(
      (t) => t.id === draggedTaskId || t.task_id === draggedTaskId,
    );

    // 3. Оптимистично обновляем UI (сразу меняем колонку)
    setTasks((prev) => ({
      ...prev,
      [sourceColumn]: prev[sourceColumn].filter(
        (t) => t.id !== draggedTaskId && t.task_id !== draggedTaskId,
      ),
      [targetColumnId]: [...prev[targetColumnId], task],
    }));

    // 4. Отправляем PATCH на бэк, чтобы сохранить статус
    try {
      const token = getToken();
      const realTaskId = task.task_id || task.id;
      await apiRequest(`/api/tasks/${realTaskId}`, {
        method: "PATCH",
        token,
        body: { status: targetColumnId },
      });
    } catch (err) {
      console.error("Не удалось сохранить перемещение задачи:", err);
      alert("Не удалось переместить задачу. Попробуйте ещё раз.");
    }

    setDraggedTaskId(null);
  };

  const handleUpdateTask = async (taskId, updatedData) => {
    // 1. Оптимистично обновляем UI (имена полей совпадают с тем, что отдаёт TaskDetailSheet)
    setTasks((prev) => {
      const updated = { ...prev };
      for (const col of Object.keys(updated)) {
        updated[col] = updated[col].map((t) =>
          String(t.id) === String(taskId) ||
          String(t.task_id) === String(taskId)
            ? {
                ...t,
                description: updatedData.description,
                assignee: updatedData.assignee,
                deadline: updatedData.due_date,
                priority: updatedData.priority,
              }
            : t,
        );
      }
      return updated;
    });

    // 2. Отправляем PATCH на бэк
    try {
      const token = getToken();
      await apiRequest(`/api/tasks/${taskId}`, {
        method: "PATCH",
        token,
        body: {
          description: updatedData.description,
          assignee: updatedData.assignee || "АК",
          due_date: updatedData.due_date || null,
          priority: updatedData.priority || "Средний",
        },
      });
    } catch (err) {
      console.warn("Бэкенд не сохранил изменения:", err);
    }
  };
  const handleAddComment = async (taskId, text) => {
    try {
      const token = getToken();
      const newComment = await apiRequest(`/api/tasks/${taskId}/comments`, {
        method: "POST",
        token,
        body: { text },
      });
      // Добавляем комментарий в нужную задачу локально
      setTasks((prev) => {
        const updated = { ...prev };
        for (const col of Object.keys(updated)) {
          updated[col] = updated[col].map((t) =>
            String(t.task_id) === String(taskId) ||
            String(t.id) === String(taskId)
              ? { ...t, comments: [...(t.comments || []), newComment] }
              : t,
          );
        }
        return updated;
      });
    } catch (err) {
      console.error("Не удалось добавить комментарий:", err);
      alert("Комментарий не сохранён");
    }
  };

  // === СОЗДАНИЕ ЗАДАЧИ ===
  const handleCreateTask = async (newTaskData) => {
    try {
      const token = getToken();

      // Отправляем запрос на создание задачи на бэкенд
      const createdTask = await apiRequest("/api/tasks", {
        method: "POST",
        token,
        body: {
          title: newTaskData.title,
          description: newTaskData.description || "",
          status: targetColumn, // Колонка, в которой нажали "Создать" (todo, inProgress и т.д.)
          priority: newTaskData.priority || "Средний",
          points: newTaskData.points || 0,
          assignee: newTaskData.assignee || "АК",
          sprint_id: Number(currentSprint),
        },
      });

      // Добавляем созданную задачу в локальный стейт нужной колонки
      setTasks((prev) => ({
        ...prev,
        [targetColumn]: [...(prev[targetColumn] || []), createdTask],
      }));

      // Закрываем модальное окно
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error("Не удалось создать задачу:", err);
      alert("Ошибка при создании задачи. Проверьте консоль.");
    }
  };

  const getFilteredTasks = (columnTasks) => {
    return columnTasks.filter((task) => {
      return (
        String(task.sprintId) === String(currentSprint) &&
        (filterAssignee ? task.assignee === filterAssignee : true) &&
        (filterPriority
          ? normalizePriority(task.priority) === filterPriority
          : true) &&
        (filterLabel ? task.labels?.includes(filterLabel) : true)
      );
    });
  };

  const currentSprintTasks = Object.values(tasks)
    .flat()
    .filter((t) => String(t.sprintId) === String(currentSprint));
  const totalSP = currentSprintTasks.reduce(
    (sum, task) => sum + Number(task.points || 0),
    0,
  );
  const doneSP = tasks.done
    .filter((t) => String(t.sprintId) === String(currentSprint))
    .reduce((sum, task) => sum + Number(task.points || 0), 0);
  const progressPercent =
    totalSP === 0 ? 0 : Math.round((doneSP / totalSP) * 100);

  return (
    <div className="flex flex-col h-full bg-gray-50/30 dark:bg-[#17191F] transition-colors">
      {/* Верхняя панель доски */}
      <div className="px-8 pt-6 pb-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Доска
        </h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            6 участников
          </span>
          <button className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Поделиться
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
          >
            <Plus size={16} /> Создать задачу
          </button>
        </div>
      </div>

      {/* Фильтры */}
      <div className="flex items-center justify-between mb-6 mt-4 px-8">
        <div className="flex gap-2 relative">
          {/* Фильтр: Исполнитель */}
          <div className="relative">
            <button
              onClick={() =>
                setOpenFilter(openFilter === "assignee" ? null : "assignee")
              }
              className={`px-3 py-1.5 bg-white dark:bg-[#20232B] border rounded-md text-sm transition-colors ${
                filterAssignee
                  ? "border-indigo-400 text-indigo-600 dark:text-indigo-400"
                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              Исполнитель {filterAssignee && `: ${filterAssignee}`} ▼
            </button>
            {openFilter === "assignee" && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 py-1">
                <button
                  onClick={() => {
                    setFilterAssignee(null);
                    setOpenFilter(null);
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Все исполнители
                </button>
                {[
                  ...new Set(
                    Object.values(tasks)
                      .flat()
                      .map((t) => t.assignee)
                      .filter(Boolean),
                  ),
                ].map((person) => (
                  <button
                    key={person}
                    onClick={() => {
                      setFilterAssignee(person);
                      setOpenFilter(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      filterAssignee === person
                        ? "text-indigo-600 dark:text-indigo-400 font-medium"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {person}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Фильтр: Приоритет */}
          <div className="relative">
            <button
              onClick={() =>
                setOpenFilter(openFilter === "priority" ? null : "priority")
              }
              className={`px-3 py-1.5 bg-white dark:bg-[#20232B] border rounded-md text-sm transition-colors ${
                filterPriority
                  ? "border-indigo-400 text-indigo-600 dark:text-indigo-400"
                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              Приоритет {filterPriority && `: ${filterPriority}`} ▼
            </button>
            {openFilter === "priority" && (
              <div className="absolute top-full left-0 mt-1 w-40 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 py-1">
                <button
                  onClick={() => {
                    setFilterPriority(null);
                    setOpenFilter(null);
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Все приоритеты
                </button>
                {["Высокий", "Средний", "Низкий"].map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setFilterPriority(p);
                      setOpenFilter(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      filterPriority === p
                        ? "text-indigo-600 dark:text-indigo-400 font-medium"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Фильтр: Метки */}
          <div className="relative">
            <button
              onClick={() =>
                setOpenFilter(openFilter === "label" ? null : "label")
              }
              className={`px-3 py-1.5 bg-white dark:bg-[#20232B] border rounded-md text-sm transition-colors ${
                filterLabel
                  ? "border-indigo-400 text-indigo-600 dark:text-indigo-400"
                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              Метки {filterLabel && `: ${filterLabel}`} ▼
            </button>
            {openFilter === "label" && (
              <div className="absolute top-full left-0 mt-1 w-40 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 py-1">
                <button
                  onClick={() => {
                    setFilterLabel(null);
                    setOpenFilter(null);
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Все метки
                </button>
                {[
                  ...new Set(
                    Object.values(tasks)
                      .flat()
                      .flatMap((t) => t.labels || []),
                  ),
                ].map((label) => (
                  <button
                    key={label}
                    onClick={() => {
                      setFilterLabel(label);
                      setOpenFilter(null);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      filterLabel === label
                        ? "text-indigo-600 dark:text-indigo-400 font-medium"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Спринт — выпадающий список */}
          <div className="relative">
            <button
              onClick={() => setOpenSprintList(!openSprintList)}
              className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-md text-sm flex items-center gap-2 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
            >
              <RefreshCw size={14} /> Спринт {currentSprint} ▼
            </button>
            {openSprintList && (
              <div className="absolute top-full left-0 mt-1 w-40 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 py-1">
                {sprints.map((sprint) => (
                  <button
                    key={sprint.id}
                    onClick={() => {
                      setCurrentSprint(sprint.id);
                      setOpenSprintList(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      currentSprint === sprint.id
                        ? "text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50 dark:bg-indigo-900/20"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {sprint.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center bg-gray-100 dark:bg-[#20232B] p-1 rounded-lg">
          <button
            onClick={() => setViewMode("kanban")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md ${viewMode === "kanban" ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500"}`}
          >
            Kanban
          </button>
          <button
            onClick={() => setViewMode("scrum")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md ${viewMode === "scrum" ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500"}`}
          >
            Scrum
          </button>
        </div>
      </div>

      {/* Плашка спринта */}
      {viewMode === "scrum" && (
        <div className="px-8 mb-6">
          <div className="bg-gray-50 dark:bg-[#20232B] border border-gray-100 dark:border-gray-700 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="font-bold text-gray-900 dark:text-white">
                  Спринт {currentSprint}
                </span>
                <span className="text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded">
                  Активен
                </span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Цель: сделать работу с доской быстрой и предсказуемой
              </span>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-end gap-1">
                <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {doneSP} из {totalSP} SP завершено - {progressPercent}%
                </span>
                <div className="w-48 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>
              <button className="px-4 py-2 bg-white dark:bg-[#2A2D35] border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
                Завершить спринт
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Колонки */}
      <div className="flex gap-4 pb-4 items-stretch flex-1 px-8 overflow-x-auto">
        <BoardColumn
          id="todo"
          title="К работе"
          color="bg-gray-400"
          tasks={getFilteredTasks(tasks.todo)}
          onTaskClick={setSelectedTask}
          onAddClick={() => {
            setTargetColumn("todo");
            setIsCreateModalOpen(true);
          }}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />
        <BoardColumn
          id="inProgress"
          title="В работе"
          color="bg-[#D89836]"
          tasks={getFilteredTasks(tasks.inProgress)}
          onTaskClick={setSelectedTask}
          onAddClick={() => {
            setTargetColumn("inProgress");
            setIsCreateModalOpen(true);
          }}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />
        <BoardColumn
          id="review"
          title="На проверке"
          color="bg-[#9A8CF1]"
          tasks={getFilteredTasks(tasks.review)}
          onTaskClick={setSelectedTask}
          onAddClick={() => {
            setTargetColumn("review");
            setIsCreateModalOpen(true);
          }}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />
        <BoardColumn
          id="done"
          title="Готово"
          color="bg-[#3E9C7A]"
          tasks={getFilteredTasks(tasks.done)}
          onTaskClick={setSelectedTask}
          onAddClick={() => {
            setTargetColumn("done");
            setIsCreateModalOpen(true);
          }}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />
      </div>

      <TaskDetailSheet
        isOpen={!!(selectedTask || externalSelectedTask)}
        onClose={() => {
          setSelectedTask(null);
          if (onCloseExternalTask) onCloseExternalTask();
        }}
        task={
          selectedTask || externalSelectedTask
            ? Object.values(tasks)
                .flat()
                .find((t) => t.id === (selectedTask || externalSelectedTask).id)
            : null
        }
        onAskAI={onOpenAIWithTask}
        onAddComment={handleAddComment}
        onToggleChecklist={() => {}}
        onUpdateTask={handleUpdateTask}
      />
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateTask}
        columnId={targetColumn}
        fixedColumn={targetColumn}
      />
    </div>
  );
}

function BoardColumn({
  id,
  title,
  color,
  tasks,
  onTaskClick,
  onAddClick,
  onDragStart,
  onDragOver,
  onDrop,
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, id)}
      className="flex-1 min-w-[260px] bg-gray-100/50 dark:bg-[#1C1F26] border border-transparent dark:border-gray-800 rounded-xl p-3 flex flex-col gap-3 h-max transition-colors"
    >
      <div className="flex items-center justify-between px-1">
        <h2 className="font-semibold text-sm flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <span className={`w-2 h-2 rounded-full ${color}`}></span>
          {title}{" "}
          <span className="text-gray-400 dark:text-gray-500 font-normal">
            {tasks.length}
          </span>
        </h2>
        <button
          onClick={onAddClick}
          className="text-gray-400 dark:text-gray-500 hover:text-gray-700"
        >
          +
        </button>
      </div>

      <div className="flex flex-col gap-2 min-h-[100px]">
        {tasks.length === 0 ? (
          <div
            key="empty"
            className="flex flex-col items-center justify-center py-10 opacity-60"
          >
            <Inbox
              size={20}
              className="text-gray-400 dark:text-gray-500 mb-2"
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">
              Нет задач
            </p>
            <button
              onClick={onAddClick}
              className="text-xs text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 font-medium"
            >
              + Создать первую
            </button>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.task_id || task.id}
              task={task}
              onClick={() => onTaskClick(task)}
              onDragStart={(e) => onDragStart(e, task.task_id || task.id)}
            />
          ))
        )}
      </div>

      <button
        onClick={onAddClick}
        className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-left px-1 py-1 shrink-0 transition-colors"
      >
        + Добавить задачу
      </button>
    </div>
  );
}

function TaskCard({ task, onClick, onDragStart }) {
  const priorityColor = PRIORITY_COLORS[normalizePriority(task.priority)]
    ? "text-[#D89836]"
    : task.priority === "Средний"
      ? "text-[#9299AA] dark:text-gray-400"
      : "text-[#6494D8]";

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="bg-white dark:bg-[#20232B] p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors flex flex-col gap-2 shadow-sm"
    >
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {task.id}
        </span>
        <span
          className={`text-xs font-medium flex items-center gap-1.5 ${priorityColor}`}
        >
          {task.priority}
        </span>
      </div>
      {/* Название задачи кликабельно, чтобы открывать детали */}
      <h3
        onClick={onClick}
        className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-tight cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400"
      >
        {task.title}
      </h3>
      <div className="flex justify-between items-center mt-1">
        <span className="text-xs text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 px-1.5 py-0.5 rounded flex items-center gap-1">
          ◇ {task.points}
        </span>
        <div
          title={
            typeof task.assignee === "object"
              ? task.assignee.name || ""
              : task.assignee || "Не назначен"
          }
          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 overflow-hidden ${getAvatarColor(task.assignee)}`}
        >
          {getInitials(task.assignee)}
        </div>
      </div>
    </div>
  );
}
