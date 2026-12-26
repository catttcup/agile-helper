import { X } from "lucide-react";

// Определяем платформу один раз
const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/i.test(
    navigator.userAgentData?.platform ||
      navigator.platform ||
      navigator.userAgent,
  );

// Модификатор: ⌘ на Mac, Ctrl на Windows/Linux
const MOD = isMac ? "⌘" : "Ctrl";

const SHORTCUTS = [
  {
    group: "Навигация",
    items: [
      { keys: [MOD, "K"], label: "Фокус на поиск в проекте" },
      { keys: [MOD, "/"], label: "Показать это окно" },
      { keys: ["Esc"], label: "Закрыть окно / карточку" },
    ],
  },
  {
    group: "Задачи",
    items: [
      { keys: ["Enter"], label: "Отправить комментарий" },
      { keys: ["Enter"], label: "Добавить пункт чек-листа" },
      { keys: ["Enter"], label: "Создать эпик (в форме)" },
    ],
  },
  {
    group: "Доска",
    items: [
      { keys: ["Перетаскивание"], label: "Переместить задачу между колонками" },
    ],
  },
];

export default function KeyboardShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white dark:bg-[#1C1F26] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
        {/* Шапка */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Сочетания клавиш
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Контент */}
        <div className="px-6 py-5 max-h-[60vh] overflow-y-auto">
          {SHORTCUTS.map((section) => (
            <div key={section.group} className="mb-5 last:mb-0">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
                {section.group}
              </h3>
              <div className="space-y-2">
                {section.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 py-1.5"
                  >
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, i) => (
                        <span key={i} className="flex items-center gap-1">
                          <kbd className="px-2 py-1 bg-gray-100 dark:bg-[#2A2D35] border border-gray-200 dark:border-gray-600 rounded text-xs font-mono text-gray-700 dark:text-gray-200 shadow-sm">
                            {k}
                          </kbd>
                          {i < item.keys.length - 1 && (
                            <span className="text-gray-400 text-xs">+</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Подвал — подсказка про ОС */}
        <div className="px-6 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-[#1A1C23] rounded-b-2xl">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {isMac
              ? "Используйте клавишу ⌘ (Command) для комбинаций."
              : "Используйте клавишу Ctrl для комбинаций."}
          </p>
        </div>
      </div>
    </div>
  );
}
