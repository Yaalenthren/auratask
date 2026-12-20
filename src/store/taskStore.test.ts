import * as taskService from "../services/taskService";
import { makeTask } from "../test/fixtures";
import { useTaskStore } from "./taskStore";

vi.mock("../utils/wait", () => ({ wait: () => Promise.resolve() }));

beforeEach(() => {
  vi.restoreAllMocks();
  useTaskStore.setState({
    tasks: [],
    isLoading: false,
    error: null,
    hasAttemptedLoad: false,
  });
});

describe("useTaskStore", () => {
  const a = makeTask({ id: "a", title: "Task A" });
  const b = makeTask({ id: "b", title: "Task B" });

  it("SET_TASKS replaces the task list", () => {
    useTaskStore.getState().setTasks([a, b]);
    expect(useTaskStore.getState().tasks).toEqual([a, b]);
  });

  it("ADD_TASK puts the created task at the start of the list", async () => {
    const c = makeTask({ id: "c", title: "Task C" });
    vi.spyOn(taskService, "createTask").mockResolvedValue(c);
    useTaskStore.setState({ tasks: [a, b] });

    await useTaskStore.getState().addTask(c);

    expect(useTaskStore.getState().tasks.map((task) => task.id)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });

  it("EDIT_TASK changes only the matching task", async () => {
    vi.spyOn(taskService, "updateTask").mockResolvedValue({
      id: "a",
      changes: { title: "Renamed", priority: "high" },
    });
    useTaskStore.setState({ tasks: [a, b] });

    await useTaskStore.getState().updateTask("a", {
      title: "Renamed",
      priority: "high",
    });

    const tasks = useTaskStore.getState().tasks;
    expect(tasks[0].title).toBe("Renamed");
    expect(tasks[0].priority).toBe("high");
    expect(tasks[1]).toEqual(b);
  });

  it("DELETE_TASK removes the matching task", async () => {
    vi.spyOn(taskService, "removeTask").mockResolvedValue("a");
    useTaskStore.setState({ tasks: [a, b] });

    await useTaskStore.getState().deleteTask("a");

    expect(useTaskStore.getState().tasks).toEqual([b]);
  });

  it("TOGGLE_COMPLETE flips between todo and done", async () => {
    vi.spyOn(taskService, "toggleTaskStatus").mockResolvedValue("a");
    useTaskStore.setState({ tasks: [a] });

    await useTaskStore.getState().toggleComplete("a");
    expect(useTaskStore.getState().tasks[0].status).toBe("done");

    await useTaskStore.getState().toggleComplete("a");
    expect(useTaskStore.getState().tasks[0].status).toBe("todo");
  });

  it("returns new arrays without mutating the original state", async () => {
    vi.spyOn(taskService, "removeTask").mockResolvedValue("a");
    const state = [a, b];
    useTaskStore.setState({ tasks: state });

    await useTaskStore.getState().deleteTask("a");

    expect(useTaskStore.getState().tasks).not.toBe(state);
    expect(state).toHaveLength(2);
  });

  it("stores fetched tasks and completes loading", async () => {
    vi.spyOn(taskService, "fetchTasks").mockResolvedValue([a, b]);

    await useTaskStore.getState().loadTasks();

    expect(useTaskStore.getState().tasks).toEqual([a, b]);
    expect(useTaskStore.getState().isLoading).toBe(false);
    expect(useTaskStore.getState().error).toBeNull();
  });

  it("stores a fetch error and clears it when retrying", async () => {
    vi.spyOn(taskService, "fetchTasks").mockRejectedValueOnce(
      new Error("Unable to load tasks."),
    );

    await useTaskStore.getState().loadTasks();

    expect(useTaskStore.getState().error).toBe("Unable to load tasks.");
    expect(useTaskStore.getState().isLoading).toBe(false);

    vi.spyOn(taskService, "fetchTasks").mockResolvedValue([]);
    const retry = useTaskStore.getState().loadTasks();
    expect(useTaskStore.getState().error).toBeNull();
    expect(useTaskStore.getState().isLoading).toBe(true);

    await retry;
    expect(useTaskStore.getState().error).toBeNull();
    expect(useTaskStore.getState().isLoading).toBe(false);
  });
});
