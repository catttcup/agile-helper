import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  RefreshCw,
  Calendar,
  BarChart3,
  Settings,
  GanttChart,
  Plus,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import KeyboardShortcutsModal from "./KeyboardShortcutsModal";

const navItems = [
  { name: "Проекты", path: "/projects", icon: FolderKanban },
  { name: "Доска", path: "/", icon: LayoutDashboard },
  { name: "Бэклог", path: "/backlog", icon: ListTodo },
  { name: "Спринты", path: "/sprints", icon: RefreshCw },
  { name: "Календарь", path: "/calendar", icon: Calendar },
  { name: "Диаграмма Ганта", path: "/gantt", icon: GanttChart },
  { name: "Аналитика", path: "/analytics", icon: BarChart3 },
  { name: "Настройки", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={`bg-white dark:bg-[#17191F] border-r border-gray-200 dark:border-gray-800 h-screen flex flex-col transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Верхняя часть: логотип */}
      <div className="p-4 flex items-center gap-2">
        <div className="w-8 h-8 shrink-0 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xl">
          ◇
        </div>
        {!isCollapsed && (
          <span className="font-bold text-gray-900 dark:text-white text-lg whitespace-nowrap">
            Ржомба
          </span>
        )}
      </div>

      {/* Профиль команды */}
      <div className="px-4 py-2">
        <button
          className={`flex items-center justify-between w-full text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1.5 rounded-md transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          {!isCollapsed && <span>Studio team</span>}
          {!isCollapsed && <span className="text-xs text-gray-400">▼</span>}
        </button>
        {!isCollapsed && (
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-2">
            Pro · 6 участников
          </div>
        )}
      </div>

      {/* Навигация */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 dark:bg-[#302A48] dark:text-[#A99AFB]"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            title={isCollapsed ? item.name : ""}
          >
            <item.icon size={18} className="shrink-0" />
            {!isCollapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Низ: Пригласить + Сочетания клавиш + Свернуть */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        {/* Пригласить команду */}
        <button
          className={`flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-gray-500 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
          title={isCollapsed ? "Пригласить команду" : ""}
        >
          <Plus size={18} className="shrink-0" />
          {!isCollapsed && <span>Пригласить команду</span>}
        </button>

        {/* Сочетания клавиш — стиль как у «Свернуть панель» */}
        <button
          onClick={() => setShowShortcuts(true)}
          className={`flex items-center gap-3 px-3 py-2 w-full mt-2 rounded-lg text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
          title={isCollapsed ? "Сочетания клавиш" : ""}
        >
          <HelpCircle size={18} className="shrink-0" />
          {!isCollapsed && <span>Сочетания клавиш</span>}
        </button>

        {/* Кнопка сворачивания */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`flex items-center gap-3 px-3 py-2 w-full mt-2 rounded-lg text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
          title={isCollapsed ? "Развернуть панель" : "Свернуть панель"}
        >
          {isCollapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
          {!isCollapsed && <span>Свернуть панель</span>}
        </button>

        <KeyboardShortcutsModal
          isOpen={showShortcuts}
          onClose={() => setShowShortcuts(false)}
        />
      </div>
    </aside>
  );
}
