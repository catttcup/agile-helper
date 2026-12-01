import { apiRequest } from "../api/api";
import { getToken } from "./authService";

const SELECTED_PROJECT_KEY = "agile-helper-selected-project";

// 1. Получить все проекты с бэкенда
export async function getProjects() {
  const token = getToken();
  return await apiRequest("/api/projects", { token });
}

export async function createProject({ name, description = "" }) {
  const cleanName = name.trim();
  if (!cleanName) throw new Error("Введите название проекта.");

  const token = getToken();
  return await apiRequest("/api/projects", {
    method: "POST",
    token,
    body: { name: cleanName, description: description.trim() },
  });
}

export function toggleProjectFavorite(id) {
  // В будущем здесь будет PATCH /api/projects/{id}/favorite
  // Пока просто возвращаем то, что есть (или можно оставить локально)
  console.warn("toggleProjectFavorite: эндпоинт на бэкенде пока не реализован");
  return []; 
}

export function selectProject(project) {
  localStorage.setItem(SELECTED_PROJECT_KEY, JSON.stringify(project));
}

export function getSelectedProject() {
  try {
    return JSON.parse(localStorage.getItem(SELECTED_PROJECT_KEY) || "null");
  } catch {
    return null;
  }
}