import type {
  NewTaskInput,
  Task,
  TaskPriority,
  TaskStatus,
} from "../types/task";

// Form state uses strings because HTML inputs always produce strings.
export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // "YYYY-MM-DD" from <input type="date">
  tags: string; // comma-separated, e.g. "uni, urgent"
}

// One optional message per field. A missing key means "no error".
export type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>;

export const EMPTY_FORM: TaskFormValues = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
  tags: "",
};

export const LIMITS = {
  titleMin: 3,
  titleMax: 80,
  descriptionMax: 500,
  tagsMax: 5,
  tagMax: 20,
} as const;

export function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean); // drops empty strings, e.g. from "a,,b,"
}

// Local "today" as YYYY-MM-DD (toISOString would give the UTC date).
function todayISO(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function validateTaskForm(
  values: TaskFormValues,
  isEditing: boolean,
): TaskFormErrors {
  const errors: TaskFormErrors = {};

  const title = values.title.trim();
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length < LIMITS.titleMin) {
    errors.title = `Title must be at least ${LIMITS.titleMin} characters.`;
  } else if (title.length > LIMITS.titleMax) {
    errors.title = `Title must be ${LIMITS.titleMax} characters or fewer.`;
  }

  if (values.description.trim().length > LIMITS.descriptionMax) {
    errors.description = `Description must be ${LIMITS.descriptionMax} characters or fewer.`;
  }

  if (!values.dueDate) {
    errors.dueDate = "Please choose a due date.";
  } else if (!isEditing && values.dueDate < todayISO()) {
    // ISO date strings sort alphabetically in date order, so < works.
    errors.dueDate = "Due date cannot be in the past.";
  }

  const tags = parseTags(values.tags);
  if (tags.length > LIMITS.tagsMax) {
    errors.tags = `Use at most ${LIMITS.tagsMax} tags.`;
  } else if (tags.some((tag) => tag.length > LIMITS.tagMax)) {
    errors.tags = `Each tag must be ${LIMITS.tagMax} characters or fewer.`;
  }

  return errors;
}

// Task -> form values (used to pre-fill the edit form)
export function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    tags: task.tags.join(", "),
  };
}

// Form values -> NewTaskInput (used when saving)
export function toNewTaskInput(values: TaskFormValues): NewTaskInput {
  return {
    title: values.title.trim(),
    description: values.description.trim() || undefined,
    status: values.status,
    priority: values.priority,
    dueDate: values.dueDate,
    tags: parseTags(values.tags),
  };
}
