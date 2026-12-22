export const PRIORITY_MAP = {
  High: "Высокий",
  Medium: "Средний",
  Low: "Низкий",
  high: "Высокий",
  medium: "Средний",
  low: "Низкий",
  "Высокий": "Высокий",
  "Средний": "Средний",
  "Низкий": "Низкий",
};

export const PRIORITY_TO_EN = {
  Высокий: "High",
  Средний: "Medium",
  Низкий: "Low",
};

export const PRIORITY_ORDER = ["Высокий", "Средний", "Низкий"];

export const PRIORITY_COLORS = {
  Высокий: "#D89836",
  Средний: "#9299AA",
  Низкий: "#6494D8",
};

export function normalizePriority(priority) {
  if (!priority) return "Средний";
  return PRIORITY_MAP[priority] || priority;
}

export function priorityToBackend(priority) {
  return PRIORITY_TO_EN[priority] || priority;
}