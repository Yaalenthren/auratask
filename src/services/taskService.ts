import type {
  NewTaskInput,
  Task,
  TaskPriority,
  TaskStatus,
  TaskUpdate,
} from "../types/task";

// The one place the data location is defined.
// BASE_URL is "/" in dev and becomes the repo path on GitHub Pages.
const TASKS_URL = `${import.meta.env.BASE_URL}data/tasks.json`;
const SIMULATED_LATENCY_MS = 500;

const STATUSES: TaskStatus[] = ["todo", "in-progress", "done"];
const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    STATUSES.includes(t.status as TaskStatus) &&
    PRIORITIES.includes(t.priority as TaskPriority) &&
    typeof t.dueDate === "string" &&
    typeof t.createdAt === "string" &&
    Array.isArray(t.tags)
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchTasks(): Promise<Task[]> {
  await wait(SIMULATED_LATENCY_MS);

  let response: Response;
  try {
    response = await fetch(TASKS_URL);
  } catch {
    throw new Error(
      "Couldn't reach the server. Check your connection and try again.",
    );
  }

  if (!response.ok) {
    throw new Error(
      `Couldn't load tasks (the server responded with ${response.status}).`,
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("The task data is not valid JSON.");
  }

  if (Array.isArray(data) && data.every(isTask)) return data;
  throw new Error("The task data is in an unexpected format.");
}

// The functions below simulate API calls. A real server would store the
// change and reply; here the reply is just a confirmation of what was asked.

export async function createTask(input: NewTaskInput): Promise<Task> {
  await wait(SIMULATED_LATENCY_MS);
  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function updateTask(
  id: string,
  changes: TaskUpdate,
): Promise<{ id: string; changes: TaskUpdate }> {
  await wait(SIMULATED_LATENCY_MS);
  return { id, changes };
}

export async function removeTask(id: string): Promise<string> {
  await wait(SIMULATED_LATENCY_MS);
  return id;
}

export async function toggleTaskStatus(id: string): Promise<string> {
  await wait(SIMULATED_LATENCY_MS);
  return id;
}
