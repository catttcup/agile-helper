import { useState, useEffect } from "react";
import {
  Link,
  MoreHorizontal,
  X,
  Sparkles,
  User,
  Circle,
  Folder,
  Tag,
  BarChart2,
  RefreshCw,
  Calendar,
} from "lucide-react";

const ASSIGNEES = [
  { id: "АК", name: "Анна Ким" },
  { id: "МС", name: "Мария Соколова" },
  { id: "ДК", name: "Дмитрий Козлов" },
];

export default function TaskDetailSheet({
  isOpen,
  onClose,
  task,
  onAskAI,
  onAddComment,
  onToggleChecklist,
  onUpdateTask,
}) {
  const [commentText, setCommentText] = useState("");
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState("");
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [editAssignee, setEditAssignee] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  useEffect(() => {
    if (task) {
      setDescDraft(task.description || "");
      setEditAssignee(task.assignee || "АК");
      setEditDeadline(
        task.deadline
          ? String(task.deadline).slice(0, 10)
          : task.due_date
            ? String(task.due_date).slice(0, 10)
            : "",
      );
      setIsEditingDesc(false);
      setNewChecklistItem("");
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "Не указан";
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getAssigneeName = (initials) => {
    const found = ASSIGNEES.find((u) => u.id === initials);
    if (found) return found.name;
    const users = {
      АК: "Анна Ким",
      МС: "Мария Соколова",
      ДК: "Дмитрий Козлов",
    };
    return users[initials] || initials || "Не назначен";
  };

  const taskKey = task.task_id || task.id;

  const handleSaveDescription = () => {
    onUpdateTask?.(taskKey, { description: descDraft });
    setIsEditingDesc(false);
  };

  const handleAddChecklistItem = () => {
    const text = newChecklistItem.trim();
    if (!text) return;
    const newItem = {
      id: Date.now(),
      text,
      completed: false,
    };
    onUpdateTask?.(taskKey, {
      checklist: [...(task.checklist || []), newItem],
    });
    setNewChecklistItem("");
  };

  const handleRemoveChecklistItem = (itemId) => {
    onUpdateTask?.(taskKey, {
      checklist: (task.checklist || []).filter((c) => c.id !== itemId),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      <div className="relative w-[650px] max-w-full bg-white dark:bg-[#1C1F26] h-full shadow-2xl flex flex-col animate-slide-in transition-colors">
        {/* Шапка */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span>Платформа 2.0</span>
            <span>/</span>
            <span className="font-medium text-gray-700 dark:text-gray-200">
              {task.id}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500">
            <button className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
              <Link size={16} />
            </button>
            <button className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
              <MoreHorizontal size={16} />
            </button>
            <button
              onClick={onClose}
              className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Основной контент */}
        <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-6">
          {/* Заголовок и кнопка ИИ */}
          <div className="flex flex-col gap-3 mb-2">
            <div className="flex justify-end">
              <button
                onClick={() => {
                  onClose();
                  onAskAI(task);
                }}
                className="px-3 py-1.5 bg-white dark:bg-[#22252D] text-gray-700 dark:text-gray-200 text-xs font-medium rounded-md border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles size={14} className="text-indigo-500" /> Спросить ИИ
              </button>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {task.title}
            </h1>
          </div>

          {/* Метаданные */}
          <div className="grid grid-cols-[1fr_1fr] gap-y-4 gap-x-8 text-sm">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <User
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Исполнитель
                </span>
                <select
                  value={editAssignee}
                  onChange={(e) => {
                    setEditAssignee(e.target.value);
                    onUpdateTask?.(taskKey, { assignee: e.target.value });
                  }}
                  className="text-sm text-gray-900 dark:text-gray-100 font-medium bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 rounded px-1 py-0.5 focus:outline-none focus:border-indigo-500"
                >
                  {ASSIGNEES.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <Circle
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Оценка
                </span>
                <span className="text-gray-900 dark:text-gray-100 font-medium">
                  {task.points} SP
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <Folder
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Эпик
                </span>
                <span className="text-gray-900 dark:text-gray-100 whitespace-nowrap">
                  Рабочее пространство
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <Tag size={16} className="text-gray-400 dark:text-gray-500" />{" "}
                  Метки
                </span>
                <div className="flex flex-wrap gap-1">
                  {task.labels && task.labels.length > 0 ? (
                    task.labels.map((label, idx) => (
                      <span
                        key={idx}
                        className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded text-xs"
                      >
                        {label}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500">
                      Нет
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <BarChart2
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Приоритет
                </span>
                <span
                  className={`font-medium ${task.priority === "Высокий" ? "text-[#D89836]" : "text-gray-900 dark:text-gray-100"}`}
                >
                  {task.priority}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <RefreshCw
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Спринт
                </span>
                <span className="text-gray-900 dark:text-gray-100 whitespace-nowrap">
                  Спринт 1
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <Calendar
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Срок
                </span>
                <input
                  type="date"
                  value={editDeadline}
                  onChange={(e) => {
                    setEditDeadline(e.target.value);
                    onUpdateTask?.(taskKey, {
                      deadline: e.target.value || null,
                    });
                  }}
                  className="text-sm text-orange-400 font-medium bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 rounded px-1 py-0.5 focus:outline-none focus:border-indigo-500 dark:[color-scheme:dark]"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100 dark:border-gray-700" />

          {/* Описание */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">
                Описание
              </h3>
              <div className="flex gap-2 text-xs text-gray-400 dark:text-gray-500">
                <button className="hover:text-gray-700 dark:hover:text-gray-300">
                  Markdown
                </button>
                <span>·</span>
                {isEditingDesc ? (
                  <>
                    <button
                      onClick={handleSaveDescription}
                      className="text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Сохранить
                    </button>
                    <button
                      onClick={() => {
                        setDescDraft(task.description || "");
                        setIsEditingDesc(false);
                      }}
                      className="hover:text-gray-700 dark:hover:text-gray-300"
                    >
                      Отмена
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditingDesc(true)}
                    className="hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    Редактировать
                  </button>
                )}
              </div>
            </div>
            {isEditingDesc ? (
              <textarea
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#22252D] text-gray-900 dark:text-gray-100 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            ) : (
              <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed min-h-[80px]">
                {task.description ? (
                  <p className="whitespace-pre-wrap">{task.description}</p>
                ) : (
                  <p className="text-gray-400 dark:text-gray-500 italic">
                    Нет описания. Нажмите "Редактировать", чтобы добавить.
                  </p>
                )}
              </div>
            )}
          </div>

          <hr className="border-gray-100 dark:border-gray-700" />

          {/* Чеклист */}
          <div className="flex flex-col gap-3 pb-4">
            <div className="flex justify-between items-center mb-1">
              <h3 className="font-bold text-gray-900 dark:text-white">
                Критерии готовности
              </h3>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {task.checklist?.filter((c) => c.completed).length || 0} из{" "}
                {task.checklist?.length || 0}
              </span>
            </div>

            {task.checklist && task.checklist.length > 0 && (
              <div className="w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full mb-2 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{
                    width: `${(task.checklist.filter((c) => c.completed).length / task.checklist.length) * 100}%`,
                  }}
                ></div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {task.checklist && task.checklist.length > 0 ? (
                task.checklist.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 group">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => onToggleChecklist(taskKey, item.id)}
                      className="mt-0.5 w-4 h-4 text-indigo-600 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer dark:bg-[#22252D]"
                    />
                    <span
                      className={`text-sm flex-1 ${item.completed ? "text-gray-400 dark:text-gray-500 line-through" : "text-gray-700 dark:text-gray-300"}`}
                    >
                      {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveChecklistItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                      title="Удалить"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Нет критериев готовности.
                </p>
              )}
            </div>

            <div className="flex gap-2 mt-1">
              <input
                type="text"
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddChecklistItem();
                  }
                }}
                placeholder="Новый критерий..."
                className="flex-1 px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#22252D] text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddChecklistItem}
                className="px-3 py-1.5 bg-indigo-500 text-white rounded-md text-sm hover:bg-indigo-600"
              >
                +
              </button>
            </div>
          </div>

          <hr className="border-gray-100 dark:border-gray-700" />

          {/* Комментарии */}
          <div className="flex flex-col gap-4 pb-10">
            <h3 className="font-bold text-gray-900 dark:text-white">
              Комментарии · {task.comments?.length || 0}
            </h3>

            {task.comments && task.comments.length > 0 ? (
              task.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">
                    {comment.author}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {getAssigneeName(comment.author)}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        {comment.date}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Пока нет комментариев.
              </p>
            )}

            <div className="relative mt-2 flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (commentText.trim()) {
                      onAddComment(taskKey, commentText);
                      setCommentText("");
                    }
                  }
                }}
                placeholder="Написать комментарий... (нажмите Enter)"
                className="w-full pl-3 pr-10 py-2.5 bg-white dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
              />
              <button
                type="button"
                onClick={() => {
                  if (commentText.trim()) {
                    onAddComment(taskKey, commentText);
                    setCommentText("");
                  }
                }}
                className="absolute right-3 top-2.5 text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-400"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
