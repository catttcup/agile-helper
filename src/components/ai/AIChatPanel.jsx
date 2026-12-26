import { useState, useEffect } from "react";
import { Sparkles, X, ThumbsUp, ThumbsDown } from "lucide-react";
import { apiRequest } from "../../api/api";
import { getToken } from "../../services/authService";

export default function AIChatPanel({
  isOpen,
  onClose,
  contextTask,
  onTasksUpdated,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [subtasks, setSubtasks] = useState([]);
  const [subtasksMessageId, setSubtasksMessageId] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [dismissedMessages, setDismissedMessages] = useState({});

  useEffect(() => {
    if (isOpen) {
      setSubtasks([]);
      setSubtasksMessageId(null);
      setFeedback({});
      setDismissedMessages({});
      setInput("");
      setIsTyping(false);

      if (contextTask) {
        setMessages([
          {
            id: Date.now(),
            role: "assistant",
            text: `Я вижу, вы открыли задачу "${contextTask.title}". Чем я могу помочь?`,
          },
        ]);
      } else {
        setMessages([
          {
            id: Date.now(),
            role: "assistant",
            text: "Привет! Я твой ИИ-ассистент. Чем помочь с проектом?",
          },
        ]);
      }
    }
  }, [isOpen, contextTask]);

  if (!isOpen) return null;

  // === Фидбек 👍 / 👎 ===
  const handleFeedback = async (messageId, rating) => {
    try {
      const token = getToken();
      await apiRequest("/api/assistant/feedback", {
        method: "POST",
        token,
        body: { message_id: messageId, rating },
      });
      setFeedback((prev) => ({ ...prev, [messageId]: rating }));
      if (rating === "not_useful") {
        setSubtasks([]);
      }
    } catch (err) {
      console.error("Ошибка фидбека", err);
    }
  };

  // === Отправка сообщения (декомпозиция) ===
  const handleSend = async (text) => {
    if (!text.trim() || isTyping) return;
    const userMessage = { id: Date.now(), role: "user", text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setSubtasks([]);
    setSubtasksMessageId(null);

    try {
      const token = getToken();
      const response = await apiRequest("/api/assistant/decompose", {
        method: "POST",
        token,
        body: {
          prompt: text,
          context_task_id: contextTask?.task_id || contextTask?.id || null,
          project_id: contextTask?.project_id || null,
        },
      });
      const aiSubtasks = response.subtasks || [];
      const newSubtasks = aiSubtasks.map((st, idx) => ({
        ...st,
        id: `temp-${idx}-${Date.now()}`,
        checked: true,
      }));
      const assistantMessageId = Date.now() + 1;
      setSubtasks(newSubtasks);
      setSubtasksMessageId(assistantMessageId);
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: "assistant",
          text: response.message || "Вот подзадачи.",
          message_id: response.message_id || null,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: `Ошибка: ${error.message}`,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // === Оценить задачу ===
  const handleEstimate = async () => {
    if (!contextTask) return;
    setIsTyping(true);
    try {
      const token = getToken();
      const res = await apiRequest("/api/assistant/estimate", {
        method: "POST",
        token,
        body: { task_id: contextTask.task_id || contextTask.id },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: res.message || "Оценка получена.",
          message_id: res.message_id,
          action: "estimate",
          estimate: res,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "assistant", text: `Ошибка: ${err.message}` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // === Найти зависимости ===
  const handleDependencies = async () => {
    if (!contextTask) return;
    setIsTyping(true);
    try {
      const token = getToken();
      const res = await apiRequest("/api/assistant/dependencies", {
        method: "POST",
        token,
        body: {
          project_id: contextTask.project_id,
          sprint_id: contextTask.sprint_id || contextTask.sprintId || 1,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: res.message || "Зависимости найдены.",
          message_id: res.message_id,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "assistant", text: `Ошибка: ${err.message}` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // === Проверить риски ===
  const handleRisks = async () => {
    setIsTyping(true);
    try {
      const token = getToken();
      const res = await apiRequest("/api/assistant/risks", {
        method: "POST",
        token,
        body: {
          project_id: contextTask?.project_id,
          sprint_id: contextTask?.sprint_id || contextTask?.sprintId || 1,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: res.message || "Риски проанализированы.",
          message_id: res.message_id,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "assistant", text: `Ошибка: ${err.message}` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // === Кому назначить ===
  const handleAssign = async () => {
    if (!contextTask) return;
    setIsTyping(true);
    try {
      const token = getToken();
      const res = await apiRequest("/api/assistant/assign", {
        method: "POST",
        token,
        body: { task_id: contextTask.task_id || contextTask.id },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text:
            res.message ||
            `Рекомендация: пользователь #${res.recommended_user_id}. ${res.reason}`,
          message_id: res.message_id,
          action: "assign",
          assign: res,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "assistant", text: `Ошибка: ${err.message}` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // === Применить оценку (story_points) ===
  const handleApplyEstimate = async (msg) => {
    try {
      const token = getToken();
      const points =
        msg.estimate?.estimate_sp ||
        msg.estimate?.story_points ||
        msg.estimate?.points;
      if (!points) return;
      await apiRequest(`/api/tasks/${contextTask.task_id || contextTask.id}`, {
        method: "PATCH",
        token,
        body: { story_points: points },
      });
      if (onTasksUpdated) onTasksUpdated();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: `✅ Оценка ${points} SP применена.`,
        },
      ]);
    } catch (err) {
      alert(`Ошибка: ${err.message}`);
    }
  };

  // === Применить назначение ===
  const handleApplyAssign = async (msg) => {
    try {
      const token = getToken();
      const userId = msg.assign?.recommended_user_id;
      if (!userId) return;
      await apiRequest(`/api/tasks/${contextTask.task_id || contextTask.id}`, {
        method: "PATCH",
        token,
        body: { user_id: userId },
      });
      if (onTasksUpdated) onTasksUpdated();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: `✅ Исполнитель назначен.`,
        },
      ]);
    } catch (err) {
      alert(`Ошибка: ${err.message}`);
    }
  };

  // === Подзадачи ===
  const toggleSubtask = (id) => {
    setSubtasks((prev) =>
      prev.map((st) => (st.id === id ? { ...st, checked: !st.checked } : st)),
    );
  };

  const handleRejectSubtasks = (messageId) => {
    setSubtasks([]);
    setSubtasksMessageId(null);
    setDismissedMessages((prev) => ({ ...prev, [messageId]: true }));
  };

  const handleApplySubtasks = async () => {
    const selected = subtasks.filter((st) => st.checked);
    if (selected.length === 0) return alert("Выберите хотя бы одну подзадачу");
    setIsApplying(true);
    try {
      const token = getToken();
      await apiRequest("/api/tasks/bulk", {
        method: "POST",
        token,
        body: {
          tasks: selected.map(({ checked, ...rest }) => rest),
          project_id: contextTask?.project_id || null,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: `✅ Создано подзадач: ${selected.length}.`,
        },
      ]);
      setSubtasks([]);
      setSubtasksMessageId(null);
      if (onTasksUpdated) onTasksUpdated();
    } catch (error) {
      alert(`Ошибка применения: ${error.message}`);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/20 dark:bg-black/60"
        onClick={onClose}
      />
      <div className="relative w-[450px] max-w-full bg-white dark:bg-[#1C1F26] h-full shadow-2xl flex flex-col animate-slide-in">
        {/* Шапка */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-[#f8f9fa] dark:bg-[#20232B]">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Sparkles
                size={18}
                className="text-gray-500 dark:text-gray-400"
              />
              <h2 className="font-bold text-gray-900 dark:text-white">
                ИИ-Ассистент
              </h2>
            </div>
            {contextTask && (
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1 ml-7">
                Контекст: {contextTask.title}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1 hover:bg-gray-100 rounded"
          >
            <X size={20} />
          </button>
        </div>

        {/* Лента сообщений */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-white dark:bg-[#1C1F26]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div className="max-w-[85%] w-full">
                <div
                  className={`rounded-2xl px-4 py-2 text-sm ${
                    msg.role === "user"
                      ? "bg-[#6c5ce7] text-white rounded-br-sm ml-auto w-fit"
                      : "bg-gray-100 dark:bg-[#20232B] text-gray-800 dark:text-gray-200 rounded-bl-sm w-fit"
                  }`}
                >
                  {msg.text}
                </div>

                {/* Кнопки фидбека 👍 / 👎 */}
                {msg.role === "assistant" && msg.message_id && (
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleFeedback(msg.message_id, "useful")}
                      className={`p-1.5 rounded-md transition-colors ${
                        feedback[msg.message_id] === "useful"
                          ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                          : "text-gray-400 hover:text-green-600 dark:hover:text-green-400"
                      }`}
                    >
                      <ThumbsUp size={14} />
                    </button>
                    <button
                      onClick={() =>
                        handleFeedback(msg.message_id, "not_useful")
                      }
                      className={`p-1.5 rounded-md transition-colors ${
                        feedback[msg.message_id] === "not_useful"
                          ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                          : "text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                      }`}
                    >
                      <ThumbsDown size={14} />
                    </button>
                  </div>
                )}

                {/* Кнопка "Применить оценку" */}
                {msg.role === "assistant" &&
                  msg.action === "estimate" &&
                  msg.estimate && (
                    <button
                      onClick={() => handleApplyEstimate(msg)}
                      className="mt-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700"
                    >
                      ✅ Применить оценку (
                      {msg.estimate.estimate_sp ||
                        msg.estimate.story_points ||
                        msg.estimate.points ||
                        "?"}{" "}
                      SP)
                    </button>
                  )}

                {/* Кнопка "Назначить исполнителя" */}
                {msg.role === "assistant" &&
                  msg.action === "assign" &&
                  msg.assign && (
                    <button
                      onClick={() => handleApplyAssign(msg)}
                      className="mt-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700"
                    >
                      ✅ Назначить исполнителя
                    </button>
                  )}

                {/* Карточки подзадач */}
                {msg.role === "assistant" &&
                  subtasks.length > 0 &&
                  msg.id === subtasksMessageId &&
                  !dismissedMessages[msg.message_id] && (
                    <div className="mt-3 space-y-2">
                      {subtasks.map((st) => (
                        <label
                          key={st.id}
                          className="flex items-start gap-2 p-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#20232B] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={st.checked}
                            onChange={() => toggleSubtask(st.id)}
                            className="mt-0.5 accent-violet-600"
                          />
                          <div className="text-sm flex-1">
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                              {st.title}
                            </div>
                            {st.description && (
                              <div className="text-gray-500 text-xs mt-0.5">
                                {st.description}
                              </div>
                            )}
                          </div>
                        </label>
                      ))}
                      <div className="flex gap-2">
                        <button
                          onClick={handleApplySubtasks}
                          disabled={isApplying}
                          className="flex-1 py-2 bg-[#6c5ce7] text-white rounded-lg text-sm font-medium hover:bg-[#5a4bcf] disabled:opacity-50"
                        >
                          {isApplying
                            ? "Применяю..."
                            : `Применить выбранные (${
                                subtasks.filter((s) => s.checked).length
                              })`}
                        </button>
                        <button
                          onClick={() => handleRejectSubtasks(msg.message_id)}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          Отклонить
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-[#20232B] text-gray-500 rounded-2xl rounded-bl-sm px-4 py-3 text-sm flex gap-1">
                <span className="animate-bounce">●</span>
                <span className="animate-bounce delay-100">●</span>
                <span className="animate-bounce delay-200">●</span>
              </div>
            </div>
          )}
        </div>

        {/* Быстрые действия — 5 кнопок */}
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1C1F26] flex gap-2 overflow-x-auto">
          <button
            onClick={() => handleSend("Разбей задачу на подзадачи")}
            className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50"
          >
            🧩 Разбить на подзадачи
          </button>
          {contextTask && (
            <>
              <button
                onClick={handleEstimate}
                className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50"
              >
                ⏱ Оценить задачу
              </button>
              <button
                onClick={handleDependencies}
                className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50"
              >
                🔗 Найти зависимости
              </button>
              <button
                onClick={handleRisks}
                className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50"
              >
                ⚠️ Проверить риски
              </button>
              <button
                onClick={handleAssign}
                className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50"
              >
                👤 Кому назначить
              </button>
            </>
          )}
        </div>

        {/* Инпут */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1C1F26]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спросите что-нибудь..."
              className="flex-1 px-4 py-2 bg-gray-50 dark:bg-[#20232B] border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#6c5ce7]"
            />
            <button
              type="submit"
              className="p-2 bg-[#6c5ce7] text-white rounded-full hover:bg-[#5a4bcf]"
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
          </form>
        </div>
      </div>
    </div>
  );
}
