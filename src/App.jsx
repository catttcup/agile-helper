import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  useNavigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import AIChatPanel from "./components/ai/AIChatPanel";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import BoardPage from "./pages/Boardpage";
import BacklogPage from "./pages/BacklogPage";
import CalendarPage from "./pages/CalendarPage";
import SprintsPage from "./pages/SprintsPage";
import GanttPage from "./pages/GanttPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProjectsPage from "./pages/ProjectsPage";

import {
  getToken,
  getSession,
  clearSession,
  getCurrentUser,
} from "./services/authService";

import { apiRequest } from "./api/api";
import { getSelectedProject } from "./services/projectsService";

const emptyTasks = {
  todo: [],
  inProgress: [],
  review: [],
  done: [],
};

// Вспомогательная функция: массив задач -> объект по колонкам
function groupTasksByStatus(tasksArray) {
  const grouped = { todo: [], inProgress: [], review: [], done: [] };
  tasksArray.forEach((task) => {
    // Берем sprint_id из бэкенда и превращаем в sprintId для фронтенда
    const normalizedTask = {
      ...task,
      id: task.id || `task-${task.task_id}`,
      sprintId: String(task.sprintId || task.sprint_id || "1"),
    };

    // Убираем подчеркивание из статуса, если оно есть (на всякий случай)
    const rawStatus = normalizedTask.status || "todo";
    const key = rawStatus === "in_progress" ? "inProgress" : rawStatus;

    if (grouped[key]) {
      grouped[key].push(normalizedTask);
    }
  });
  return grouped;
}

function RequireAuth({ children }) {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    window.location.href = "/login";
    return null;
  }

  return children;
}

function RequireProject({ children }) {
  const project = getSelectedProject();
  if (!project) {
    // Используем window.location вместо Navigate, чтобы избежать цикла
    window.location.href = "/projects";
    return null;
  }
  return children;
}

function Logout() {
  useEffect(() => {
    clearSession();
    window.location.replace("/login");
  }, []);

  return (
    <div className="min-h-screen grid place-items-center text-gray-500">
      Выходим из аккаунта…
    </div>
  );
}

function AppLayout() {
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [aiContext, setAiContext] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [globalTasks, setGlobalTasks] = useState(emptyTasks);
  const navigate = useNavigate();
  const [selectedProjectId, setSelectedProjectId] = useState(
    getSelectedProject()?.id,
  );

  // Загружаем задачи с бэкенда при монтировании
  useEffect(() => {
    async function loadTasks() {
      try {
        const token = getToken();
        if (!token) return;
        const tasksArray = await apiRequest("/api/tasks", { token });
        setGlobalTasks(groupTasksByStatus(tasksArray));
      } catch (err) {
        console.error("Не удалось загрузить задачи", err);
      }
    }
    loadTasks();
  }, [selectedProjectId]);

  const openAI = () => {
    setAiContext(null);
    setIsAIChatOpen(true);
  };

  const openAIWithTask = (task) => {
    setAiContext(task);
    setIsAIChatOpen(true);
  };

  // Обновление задач (вызывается из AIChatPanel после "Применить")
  const refreshTasks = async () => {
    try {
      const token = getToken();
      if (!token) return;
      const tasksArray = await apiRequest("/api/tasks", { token });
      setGlobalTasks(groupTasksByStatus(tasksArray));
    } catch (err) {
      console.error("Не удалось обновить задачи", err);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-white dark:bg-[#17191F] font-sans text-gray-900 dark:text-gray-100 transition-colors">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-full bg-gray-50/30 dark:bg-[#17191F]">
        <Topbar
          onOpenAI={openAI}
          tasks={globalTasks}
          onTaskClick={setSelectedTask}
        />

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route
              path="/"
              element={
                <RequireProject>
                  <BoardPage
                    onOpenAIWithTask={openAIWithTask}
                    tasks={globalTasks}
                    setTasks={setGlobalTasks}
                    externalSelectedTask={selectedTask}
                    onCloseExternalTask={() => setSelectedTask(null)}
                    onRefreshTasks={refreshTasks} // <-- передаём для обновления после создания
                  />
                </RequireProject>
              }
            />

            <Route
              path="/backlog"
              element={
                <RequireProject>
                  <BacklogPage
                    tasks={globalTasks}
                    onTasksChange={setGlobalTasks}
                    onOpenTask={(task) => setSelectedTask(task)}
                    onOpenBoard={() => navigate("/")}
                  />
                </RequireProject>
              }
            />

            <Route
              path="/calendar"
              element={
                <RequireProject>
                  <CalendarPage tasks={globalTasks} />
                </RequireProject>
              }
            />

            <Route
              path="/gantt"
              element={
                <RequireProject>
                  <GanttPage tasks={globalTasks} />
                </RequireProject>
              }
            />

            <Route
              path="/analytics"
              element={
                <RequireProject>
                  <AnalyticsPage tasks={globalTasks} />
                </RequireProject>
              }
            />

            <Route
              path="/sprints"
              element={
                <RequireProject>
                  <SprintsPage tasks={globalTasks} setTasks={setGlobalTasks} />
                </RequireProject>
              }
            />

            <Route path="/settings" element={<SettingsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <AIChatPanel
        isOpen={isAIChatOpen}
        onClose={() => setIsAIChatOpen(false)}
        contextTask={aiContext}
        onTasksUpdated={refreshTasks}
      />
    </div>
  );
}

function AppRoutes() {
  const [session, setSession] = useState(getSession());
  const [checkingSession, setCheckingSession] = useState(Boolean(getSession()));

  useEffect(() => {
    let active = true;

    async function validateSession() {
      if (!getSession()) {
        setCheckingSession(false);
        return;
      }

      try {
        const user = await getCurrentUser();

        if (active) {
          localStorage.setItem("agile-helper-session", JSON.stringify(user));
          setSession(user);
        }
      } catch {
        clearSession();

        if (active) {
          setSession(null);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    validateSession();

    return () => {
      active = false;
    };
  }, []);

  if (checkingSession) {
    return (
      <div className="min-h-screen grid place-items-center text-gray-500">
        Проверяем авторизацию…
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={session ? <Navigate to="/projects" replace /> : <LoginPage />}
      />

      <Route
        path="/register"
        element={
          session ? <Navigate to="/projects" replace /> : <RegisterPage />
        }
      />

      <Route
        path="/projects"
        element={
          <RequireAuth>
            <ProjectsPage />
          </RequireAuth>
        }
      />

      <Route path="/logout" element={<Logout />} />

      <Route
        path="/*"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
