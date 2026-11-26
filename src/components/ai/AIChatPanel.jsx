import { useState, useEffect } from "react";
import { Sparkles, X } from "lucide-react";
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
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubtasks([]);
      if (contextTask) {
        setMessages([
          {
            id: Date.now(),
            role: "assistant",
            text: `Я вижу, вы открыли задачу "${contextTask.title}". Чем я могу помочь? Могу сгенерировать описание, разбить на подзадачи или оценить сложность.`,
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

  const handleSend = async (text) => {
    if (!text.trim()) return;

    const userMessage = { id: Date.now(), role: "user", text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setSubtasks([]);

    try {
      const token = getToken();
      const response = await apiRequest("/api/assistant/decompose", {
        method: "POST",
        token,
        body: {
          prompt: text,
          context_task_id: contextTask?.task_id || contextTask?.id || null,
        },
      });

      const aiSubtasks = response.subtasks || [];

      setSubtasks(
        aiSubtasks.map((st, idx) => ({
          ...st,
          id: `temp-${idx}-${Date.now()}`,
          checked: true,
        })),
      );

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text:
            response.message ||
            "Я разбил задачу на подзадачи. Отметьте нужные и нажмите «Применить».",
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

  const toggleSubtask = (id) => {
    setSubtasks((prev) =>
      prev.map((st) => (st.id === id ? { ...st, checked: !st.checked } : st)),
    );
  };

  const handleApplySubtasks = async () => {
    const selected = subtasks.filter((st) => st.checked);
    if (selected.length === 0) {
      alert("Выберите хотя бы одну подзадачу");
      return;
    }

    setIsApplying(true);
    try {
      const token = getToken();
      await apiRequest("/api/tasks/bulk", {
        method: "POST",
        token,
        body: {
          tasks: selected.map(({ checked, ...rest }) => rest),
        },
      });

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          text: `✅ Создано подзадач: ${selected.length}. Доска обновлена.`,
        },
      ]);
      setSubtasks([]);

      if (onTasksUpdated) {
        onTasksUpdated();
      }
    } catch (error) {
      alert(`Ошибка применения: ${error.message}`);
    } finally {
      setIsApplying(false);
    }
  };

  const lastAssistantId = [...messages]
    .reverse()
    .find((m) => m.role === "assistant")?.id;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/20 dark:bg-black/60 transition-colors"
        onClick={onClose}
      ></div>

      <div className="relative w-[450px] max-w-full bg-white dark:bg-[#1C1F26] h-full shadow-2xl flex flex-col animate-slide-in transition-colors">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-[#f8f9fa] dark:bg-[#20232B] transition-colors">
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
            className="text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-white dark:bg-[#1C1F26] transition-colors">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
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

                {/* Карточки подзадач */}
                {msg.role === "assistant" &&
                  subtasks.length > 0 &&
                  msg.id === lastAssistantId && (
                    <div className="mt-3 space-y-2">
                      {subtasks.map((st) => (
                        <label
                          key={st.id}
                          className="flex items-start gap-2 p-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#20232B] cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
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
                              <div className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">
                                {st.description}
                              </div>
                            )}
                          </div>
                        </label>
                      ))}
                      <button
                        onClick={handleApplySubtasks}
                        disabled={isApplying}
                        className="w-full py-2 bg-[#6c5ce7] text-white rounded-lg text-sm font-medium hover:bg-[#5a4bcf] disabled:opacity-50 transition-colors"
                      >
                        {isApplying
                          ? "Применяю..."
                          : `Применить выбранные (${subtasks.filter((s) => s.checked).length})`}
                      </button>
                    </div>
                  )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-[#20232B] text-gray-500 dark:text-gray-400 rounded-2xl rounded-bl-sm px-4 py-3 text-sm flex gap-1 transition-colors">
                <span className="animate-bounce">●</span>
                <span className="animate-bounce delay-100">●</span>
                <span className="animate-bounce delay-200">●</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1C1F26] flex gap-2 overflow-x-auto transition-colors">
          <button
            onClick={() => handleSend("Сгенерируй описание для задачи")}
            className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Сгенерировать описание
          </button>
          <button
            onClick={() => handleSend("Разбей задачу на подзадачи")}
            className="shrink-0 px-3 py-1.5 border border-gray-200 dark:border-gray-600 rounded-full text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Разбить на подзадачи
          </button>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1C1F26] transition-colors">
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
              className="flex-1 px-4 py-2 bg-gray-50 dark:bg-[#20232B] border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#6c5ce7] transition-colors"
            />
            <button
              type="submit"
              className="p-2 bg-[#6c5ce7] text-white rounded-full hover:bg-[#5a4bcf] transition-colors flex items-center justify-center"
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
