import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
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
  getSession,
  clearSession,
  getCurrentUser,
} from "./services/authService";

import { getSelectedProject } from "./services/projectsService";

const emptyTasks = {
  todo: [],
  inProgress: [],
  review: [],
  done: [],
};

function RequireAuth({ children }) {
  const location = useLocation();

  return getSession() ? (
    children
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}

function RequireProject({ children }) {
  return getSelectedProject() ? children : <Navigate to="/projects" replace />;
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
  const [globalTasks, setGlobalTasks] = useState(emptyTasks);
  const [selectedTask, setSelectedTask] = useState(null);

  const openAI = () => {
    setAiContext(null);
    setIsAIChatOpen(true);
  };

  const openAIWithTask = (task) => {
    setAiContext(task);
    setIsAIChatOpen(true);
  };

  return (
    <div className="flex h-screen w-screen bg-white font-sans text-gray-900">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-full bg-gray-50/30">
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
