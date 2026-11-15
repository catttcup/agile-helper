const PROJECTS_KEY = "agile-helper-projects";
const SELECTED_PROJECT_KEY = "agile-helper-selected-project";

export function getProjects() {
  try { return JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]"); }
  catch { return []; }
}
export function createProject({ name, description = "" }) {
  const cleanName = name.trim();
  if (!cleanName) throw new Error("Введите название проекта.");
  const project = {
    id: `project-${Date.now()}`, name: cleanName, description: description.trim(),
    isFavorite: false, createdAt: new Date().toISOString(), taskCount: 0, memberCount: 1
  };
  localStorage.setItem(PROJECTS_KEY, JSON.stringify([project, ...getProjects()]));
  return project;
}
export function toggleProjectFavorite(id) {
  const updated = getProjects().map((p) => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  return updated;
}
export function selectProject(project) {
  localStorage.setItem(SELECTED_PROJECT_KEY, JSON.stringify(project));
}
export function getSelectedProject() {
  try { return JSON.parse(localStorage.getItem(SELECTED_PROJECT_KEY) || "null"); }
  catch { return null; }
}
