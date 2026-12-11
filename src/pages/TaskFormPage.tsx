import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/useTasks";
import { PRIORITY_LABELS, STATUS_LABELS } from "../types/task";
import type { TaskPriority, TaskStatus } from "../types/task";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import {
  EMPTY_FORM,
  LIMITS,
  taskToFormValues,
  toNewTaskInput,
  validateTaskForm,
} from "../utils/taskForm";
import type { TaskFormErrors, TaskFormValues } from "../utils/taskForm";

// Outer component: only job is to reset the form when the route changes.
export default function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  return <TaskForm key={id ?? "new"} taskId={id} />;
}

function TaskForm({ taskId }: { taskId?: string }) {
  const navigate = useNavigate();
  const { addTask, editTask, getTaskById } = useTasks();

  const isEditing = taskId !== undefined;
  const existingTask = isEditing ? getTaskById(taskId) : undefined;

  const [values, setValues] = useState<TaskFormValues>(
    existingTask ? taskToFormValues(existingTask) : EMPTY_FORM,
  );
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Editing an id that doesn't exist (e.g. /tasks/999/edit)
  if (isEditing && !existingTask) {
    return (
      <EmptyState
        title="Task not found"
        message="This task may have been deleted."
        action={
          <Link to="/tasks" className="btn btn-primary">
            Back to all tasks
          </Link>
        }
      />
    );
  }

  function setField<K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Editing a field clears that field's error straight away
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the browser's full-page form submit

    const foundErrors = validateTaskForm(values, isEditing);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) {
      document.getElementById(Object.keys(foundErrors)[0])?.focus();
      return; // invalid: stay here
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const input = toNewTaskInput(values);
      if (taskId !== undefined) {
        await editTask(taskId, input);
        navigate(`/tasks/${taskId}`);
      } else {
        await addTask(input);
        navigate("/tasks");
      }
    } catch {
      setSubmitError("We couldn't save your task. Please try again.");
      setIsSubmitting(false);
    }
  }

  const cancelTo = isEditing ? `/tasks/${taskId}` : "/tasks";

  return (
    <div className="form-card">
      <h1 className="form-title">{isEditing ? "Edit task" : "New task"}</h1>

      <form onSubmit={handleSubmit} noValidate>
        {/* Title */}
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title
          </label>
          <input
            id="title"
            type="text"
            className={`form-input${errors.title ? " is-invalid" : ""}`}
            value={values.title}
            onChange={(e) => setField("title", e.target.value)}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "title-error" : undefined}
            aria-required="true"
          />
          {errors.title && (
            <p id="title-error" className="form-error" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description (optional)
          </label>
          <textarea
            id="description"
            rows={4}
            className={`form-textarea${errors.description ? " is-invalid" : ""}`}
            value={values.description}
            onChange={(e) => setField("description", e.target.value)}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={
              errors.description
                ? "description-hint description-error"
                : "description-hint"
            }
          />
          <p className="form-hint">
            {values.description.length}/{LIMITS.descriptionMax}
          </p>
          <p id="description-hint" className="form-hint">
            {values.description.length}/{LIMITS.descriptionMax}
          </p>
          {errors.description && (
            <p id="description-error" className="form-error" role="alert">
              {errors.description}
            </p>
          )}
        </div>

        {/* Status + Priority */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="status" className="form-label">
              Status
            </label>
            <select
              id="status"
              className="form-select"
              value={values.status}
              onChange={(e) => setField("status", e.target.value as TaskStatus)}
            >
              {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="priority" className="form-label">
              Priority
            </label>
            <select
              id="priority"
              className="form-select"
              value={values.priority}
              onChange={(e) =>
                setField("priority", e.target.value as TaskPriority)
              }
            >
              {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Due date */}
        <div className="form-group">
          <label htmlFor="dueDate" className="form-label">
            Due date
          </label>
          <input
            id="dueDate"
            type="date"
            className={`form-input${errors.dueDate ? " is-invalid" : ""}`}
            value={values.dueDate}
            onChange={(e) => setField("dueDate", e.target.value)}
            aria-invalid={errors.dueDate ? true : undefined}
            aria-describedby={errors.dueDate ? "dueDate-error" : undefined}
            aria-required="true"
          />
          {errors.dueDate && (
            <p id="dueDate-error" className="form-error" role="alert">
              {errors.dueDate}
            </p>
          )}
        </div>

        {/* Tags */}
        <div className="form-group">
          <label htmlFor="tags" className="form-label">
            Tags (optional)
          </label>
          <input
            id="tags"
            type="text"
            className={`form-input${errors.tags ? " is-invalid" : ""}`}
            value={values.tags}
            onChange={(e) => setField("tags", e.target.value)}
            aria-invalid={errors.tags ? true : undefined}
            aria-describedby={errors.tags ? "tags-error" : "tags-hint"}
          />
          <p id="tags-hint" className="form-hint">
            Separate tags with commas, e.g. uni, urgent
          </p>
          {errors.tags && (
            <p id="tags-error" className="form-error" role="alert">
              {errors.tags}
            </p>
          )}
        </div>

        {submitError && (
          <ErrorBanner
            message={submitError}
            onDismiss={() => setSubmitError(null)}
          />
        )}

        <div className="form-actions">
          <Link to={cancelTo} className="btn btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Saving…"
              : isEditing
                ? "Save changes"
                : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
