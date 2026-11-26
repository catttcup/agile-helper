import { Sparkles } from "lucide-react";
import SearchDropdown from "./SearchDropdown";
import UserProfileMenu from "./UserProfileMenu";
import NotificationsMenu from "./NotificationsMenu";
import { getSelectedProject } from "../services/projectsService";

export default function Topbar({ onOpenAI, tasks, onTaskClick }) {
  const project = getSelectedProject();

  return (
    <header className="h-16 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1C1F26] flex items-center justify-between px-6 relative z-40 transition-colors">
      {/* Левая часть: Проект */}
      <div className="flex items-center gap-4">
        <button className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-colors">
          <span className="text-gray-400">◈</span>{" "}
          {project?.name || "Платформа 2.0"}
        </button>
      </div>

      {/* Правая часть: Поиск, ИИ, Уведомления, Аватар */}
      <div className="flex items-center gap-4">
        <SearchDropdown tasks={tasks} onTaskClick={onTaskClick} />

        <button
          onClick={onOpenAI}
          className="text-sm font-medium border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors text-gray-700 dark:text-gray-300"
        >
          <Sparkles size={16} className="text-gray-500 dark:text-gray-400" />
          ИИ-ассистент
        </button>

        <NotificationsMenu />

        <UserProfileMenu />
      </div>
    </header>
  );
}
