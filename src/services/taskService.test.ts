import { createTask, fetchTasks } from "./taskService";
import { makeTask } from "../test/fixtures";

// Replace the simulated delay with an instant promise.
vi.mock("../utils/wait", () => ({ wait: () => Promise.resolve() }));

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function respondWith(
  body: unknown,
  init: { ok?: boolean; status?: number } = {},
) {
  fetchMock.mockResolvedValue({
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: async () => body,
  });
}

describe("fetchTasks", () => {
  it("requests the JSON file and returns the tasks", async () => {
    const tasks = [makeTask({ id: "1" }), makeTask({ id: "2" })];
    respondWith(tasks);

    await expect(fetchTasks()).resolves.toEqual(tasks);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("data/tasks.json"),
    );
  });

  it("explains a network failure in plain language", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchTasks()).rejects.toThrow(/couldn't reach the server/i);
  });

  it("reports the HTTP status when the server responds with an error", async () => {
    respondWith(null, { ok: false, status: 404 });
    await expect(fetchTasks()).rejects.toThrow(/404/);
  });

  it("reports invalid JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    });
    await expect(fetchTasks()).rejects.toThrow(/not valid JSON/i);
  });

  it("rejects data that does not match the Task shape", async () => {
    respondWith([{ id: 1, title: "missing most fields" }]);
    await expect(fetchTasks()).rejects.toThrow(/unexpected format/i);
  });
});

describe("createTask", () => {
  it("keeps the input and adds an id and a createdAt date", async () => {
    const { id, createdAt, ...input } = makeTask({
      title: "Plan sprint",
      createdAt: "2000-01-01",
    });

    const created = await createTask(input);

    expect(created.title).toBe("Plan sprint");
    expect(created.id).not.toBe(id);
    expect(created.id).toEqual(expect.any(String));
    expect(created.createdAt).not.toBe(createdAt);
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
