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
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import { getInitials, getAvatarColor } from "../../utils/avatar";
import {
  normalizePriority,
  priorityToBackend,
  PRIORITY_ORDER,
  PRIORITY_COLORS,
} from "../../utils/priority";
import { apiRequest } from "../../api/api";
import { getToken } from "../../services/authService";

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
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    description: "",
    assignee: "",
    deadline: "",
    checklist: [],
    priority: "Средний",
  });
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editModalData, setEditModalData] = useState({
    title: "",
    description: "",
    assignee: "",
    priority: "Средний",
    due_date: "",
    story_points: 0,
    sprint_id: 1,
  });

  useEffect(() => {
    if (task) {
      setEditData({
        description: task.description || "",
        assignee: task.assignee || "",
        deadline: task.deadline || "",
        checklist: task.checklist || [],
        priority: normalizePriority(task.priority),
      });
      setIsEditing(false);
    }
  }, [task]);

  useEffect(() => {
    if (isEditModalOpen && task) {
      setEditModalData({
        title: task.title || "",
        description: task.description || "",
        assignee: task.assignee || "",
        priority: normalizePriority(task.priority) || "Средний",
        due_date: task.due_date || task.deadline || "",
        story_points: task.story_points || task.points || 0,
        sprint_id: task.sprint_id || task.sprintId || 1,
      });
    }
  }, [isEditModalOpen, task]);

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

  const getAssigneeName = (assignee) => {
    if (!assignee) return "Не назначен";
    if (typeof assignee === "object") {
      return (
        assignee.name || assignee.username || assignee.email || "Не назначен"
      );
    }
    const users = {
      АК: "Анна Ким",
      МС: "Мария Соколова",
      ДК: "Дмитрий Козлов",
    };
    return users[assignee] || assignee;
  };

  const handleSave = () => {
    if (onUpdateTask) {
      onUpdateTask(task.task_id || task.id, {
        description: editData.description,
        assignee: editData.assignee,
        due_date: editData.deadline || null,
        priority: priorityToBackend(editData.priority),
      });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      description: task.description || "",
      assignee: task.assignee || "",
      deadline: task.deadline || "",
      checklist: task.checklist || [],
      priority: normalizePriority(task.priority),
    });
    setIsEditing(false);
  };
  const handleSaveEdit = async () => {
    try {
      const token = getToken();
      await apiRequest(`/api/tasks/${task.task_id || task.id}`, {
        method: "PATCH",
        token,
        body: {
          title: editModalData.title,
          description: editModalData.description,
          assignee: editModalData.assignee,
          priority: priorityToBackend(editModalData.priority),
          due_date: editModalData.due_date || null,
          story_points: Number(editModalData.story_points) || 0,
          sprint_id: Number(editModalData.sprint_id) || 1,
        },
      });

      // Обновляем локальный стейт
      if (onUpdateTask) {
        onUpdateTask(task.task_id || task.id, {
          title: editModalData.title,
          description: editModalData.description,
          assignee: editModalData.assignee,
          priority: priorityToBackend(editModalData.priority),
          due_date: editModalData.due_date || null,
          story_points: Number(editModalData.story_points) || 0,
        });
      }

      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Ошибка сохранения:", err);
      alert("Не удалось сохранить изменения");
    }
  };

  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    const newItem = {
      id: `temp-${Date.now()}`,
      text: newChecklistItem.trim(),
      completed: false,
    };
    setEditData((prev) => ({
      ...prev,
      checklist: [...prev.checklist, newItem],
    }));
    setNewChecklistItem("");
  };

  const removeChecklistItem = (itemId) => {
    setEditData((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((item) => item.id !== itemId),
    }));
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
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {task.title}
              </h1>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0"
              >
                Редактировать
              </button>
            </div>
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
                {isEditing ? (
                  <select
                    value={editData.assignee}
                    onChange={(e) =>
                      setEditData({ ...editData, assignee: e.target.value })
                    }
                    className="flex-1 px-2 py-1 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Не назначен</option>
                    <option value="АК">Анна Ким</option>
                    <option value="МС">Мария Соколова</option>
                    <option value="ДК">Дмитрий Козлов</option>
                  </select>
                ) : (
                  <span className="text-gray-900 dark:text-gray-100 font-medium">
                    {getAssigneeName(task.assignee)}
                  </span>
                )}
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
              {/* ПРИОРИТЕТ — ИСПРАВЛЕННЫЙ БЛОК */}
              <div className="flex items-center gap-3">
                <span className="text-gray-500 dark:text-gray-400 w-32 flex items-center gap-2 whitespace-nowrap">
                  <BarChart2
                    size={16}
                    className="text-gray-400 dark:text-gray-500"
                  />{" "}
                  Приоритет
                </span>
                {isEditing ? (
                  <select
                    value={editData.priority}
                    onChange={(e) =>
                      setEditData({ ...editData, priority: e.target.value })
                    }
                    className="flex-1 px-2 py-1 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {PRIORITY_ORDER.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    className="font-medium"
                    style={{
                      color:
                        PRIORITY_COLORS[normalizePriority(task.priority)] ||
                        "inherit",
                    }}
                  >
                    {normalizePriority(task.priority)}
                  </span>
                )}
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
                {isEditing ? (
                  <input
                    type="date"
                    value={
                      editData.deadline
                        ? String(editData.deadline).split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditData({ ...editData, deadline: e.target.value })
                    }
                    className="flex-1 px-2 py-1 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                ) : (
                  <span className="text-orange-400 font-medium whitespace-nowrap">
                    {formatDate(task.deadline)}
                  </span>
                )}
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
              {!isEditing ? (
                <div className="flex gap-2 text-xs text-gray-400 dark:text-gray-500">
                  <button className="hover:text-gray-700 dark:hover:text-gray-300">
                    Markdown
                  </button>
                  <span>·</span>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
                  >
                    Редактировать
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    className="px-3 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-3 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1"
                  >
                    <Save size={12} /> Сохранить
                  </button>
                </div>
              )}
            </div>

            {isEditing ? (
              <textarea
                value={editData.description}
                onChange={(e) =>
                  setEditData({ ...editData, description: e.target.value })
                }
                className="w-full min-h-[120px] p-3 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                placeholder="Добавьте описание задачи..."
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
                {editData.checklist.filter((c) => c.completed).length} из{" "}
                {editData.checklist.length}
              </span>
            </div>

            {editData.checklist.length > 0 && (
              <div className="w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full mb-2 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{
                    width: `${(editData.checklist.filter((c) => c.completed).length / editData.checklist.length) * 100}%`,
                  }}
                ></div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {editData.checklist.length > 0 ? (
                editData.checklist.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 group">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => {
                        if (isEditing) {
                          setEditData((prev) => ({
                            ...prev,
                            checklist: prev.checklist.map((i) =>
                              i.id === item.id
                                ? { ...i, completed: !i.completed }
                                : i,
                            ),
                          }));
                        } else {
                          onToggleChecklist(task.id, item.id);
                        }
                      }}
                      className="mt-0.5 w-4 h-4 text-indigo-600 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer dark:bg-[#22252D]"
                    />
                    <span
                      className={`flex-1 text-sm ${item.completed ? "text-gray-400 dark:text-gray-500 line-through" : "text-gray-700 dark:text-gray-300"}`}
                    >
                      {item.text}
                    </span>
                    {isEditing && (
                      <button
                        onClick={() => removeChecklistItem(item.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        title="Удалить пункт"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Нет критериев готовности.
                </p>
              )}

              {isEditing && (
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={newChecklistItem}
                    onChange={(e) => setNewChecklistItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addChecklistItem();
                      }
                    }}
                    placeholder="Добавить новый пункт..."
                    className="flex-1 px-3 py-1.5 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    onClick={addChecklistItem}
                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded transition-colors"
                    title="Добавить"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              )}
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
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 overflow-hidden ${getAvatarColor(comment.author)}`}
                  >
                    {getInitials(comment.author)}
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
                      onAddComment(task.id, commentText);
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
                    onAddComment(task.id, commentText);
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
      {/* Модальное окно редактирования */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsEditModalOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#1C1F26] rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Редактировать задачу
                </h2>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Название задачи
                </label>
                <input
                  type="text"
                  value={editModalData.title}
                  onChange={(e) =>
                    setEditModalData({
                      ...editModalData,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Описание
                </label>
                <textarea
                  value={editModalData.description}
                  onChange={(e) =>
                    setEditModalData({
                      ...editModalData,
                      description: e.target.value,
                    })
                  }
                  rows={4}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Исполнитель
                  </label>
                  <select
                    value={editModalData.assignee}
                    onChange={(e) =>
                      setEditModalData({
                        ...editModalData,
                        assignee: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Не назначен</option>
                    <option value="АК">Анна Ким</option>
                    <option value="МС">Мария Соколова</option>
                    <option value="ДК">Дмитрий Козлов</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Приоритет
                  </label>
                  <select
                    value={editModalData.priority}
                    onChange={(e) =>
                      setEditModalData({
                        ...editModalData,
                        priority: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {["Высокий", "Средний", "Низкий"].map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Срок
                  </label>
                  <input
                    type="date"
                    value={
                      editModalData.due_date
                        ? String(editModalData.due_date).split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditModalData({
                        ...editModalData,
                        due_date: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Оценка (SP)
                  </label>
                  <input
                    type="number"
                    value={editModalData.story_points}
                    onChange={(e) =>
                      setEditModalData({
                        ...editModalData,
                        story_points: Number(e.target.value) || 0,
                      })
                    }
                    min="0"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#22252D] border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Сохранить изменения
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
