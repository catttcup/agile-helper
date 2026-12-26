import { useState, useRef, useEffect } from "react";
import { LogOut, User, Settings, Keyboard } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getSession, clearSession } from "../services/authService";
import { useTheme } from "../context/ThemeContext";
import KeyboardShortcutsModal from "./KeyboardShortcutsModal";

export default function UserProfileMenu() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const session = getSession();

  const initials = session?.name
    ? session.name
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "??";

  const displayName = session?.name || "Пользователь";
  const displayEmail = session?.email || "—";

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold text-sm hover:ring-2 hover:ring-indigo-200 dark:hover:ring-indigo-700 transition-all cursor-pointer"
        title={displayName}
      >
        {initials}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-[#20232B] border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden z-50 animate-slide-up transition-colors">
          <div className="p-4 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700">
            <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-lg">
              {initials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-gray-900 dark:text-white truncate">
                {displayName}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {displayEmail}
              </span>
            </div>
          </div>

          <div className="p-2 flex flex-col">
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors flex items-center gap-2"
            >
              <User size={16} className="text-gray-400 dark:text-gray-500" />{" "}
              Мой профиль
            </Link>
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors flex items-center gap-2"
            >
              <Settings
                size={16}
                className="text-gray-400 dark:text-gray-500"
              />{" "}
              Настройки аккаунта
            </Link>
            <button
              onClick={() => {
                setIsOpen(false);
                setShowShortcuts(true);
              }}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors flex items-center gap-2"
            >
              <Keyboard
                size={16}
                className="text-gray-400 dark:text-gray-500"
              />{" "}
              Сочетания клавиш
            </button>
          </div>

          <div className="p-2 border-t border-gray-100 dark:border-gray-700">
            <div className="px-3 py-1 text-xs font-semibold text-gray-400 dark:text-gray-500 mb-1">
              Оформление
            </div>
            <div className="flex gap-1 px-2">
              <button
                onClick={() => setTheme("light")}
                className={`flex-1 py-1.5 text-xs font-medium rounded border transition-colors ${theme === "light" ? "bg-gray-50 border-gray-300 text-gray-900 dark:bg-gray-700 dark:border-gray-600 dark:text-white" : "border-transparent text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"}`}
              >
                Светлая
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`flex-1 py-1.5 text-xs font-medium rounded border transition-colors ${theme === "dark" ? "bg-gray-50 border-gray-300 text-gray-900 dark:bg-gray-700 dark:border-gray-600 dark:text-white" : "border-transparent text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"}`}
              >
                Тёмная
              </button>
              {/* <button
                onClick={() => setTheme("system")}
                className={`flex-1 py-1.5 text-xs font-medium rounded border transition-colors ${theme === "system" ? "bg-gray-50 border-gray-300 text-gray-900 dark:bg-gray-700 dark:border-gray-600 dark:text-white" : "border-transparent text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"}`}
              >
                Система
              </button> */}
            </div>
          </div>

          <div className="p-2 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-md transition-colors font-medium"
            >
              <LogOut size={16} /> Выйти из аккаунта
            </button>
          </div>
        </div>
      )}
      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />
    </div>
  );
}
