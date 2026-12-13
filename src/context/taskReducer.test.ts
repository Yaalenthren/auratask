import { taskReducer } from "./taskReducer";
import { makeTask } from "../test/fixtures";

describe("taskReducer", () => {
  const a = makeTask({ id: "a", title: "Task A" });
  const b = makeTask({ id: "b", title: "Task B" });

  it("ADD_TASK puts the new task at the start of the list", () => {
    const c = makeTask({ id: "c", title: "Task C" });
    const result = taskReducer([a, b], { type: "ADD_TASK", payload: c });
    expect(result.map((t) => t.id)).toEqual(["c", "a", "b"]);
  });

  it("EDIT_TASK changes only the matching task", () => {
    const result = taskReducer([a, b], {
      type: "EDIT_TASK",
      payload: { id: "a", changes: { title: "Renamed", priority: "high" } },
    });
    expect(result[0].title).toBe("Renamed");
    expect(result[0].priority).toBe("high");
    expect(result[1]).toEqual(b);
  });

  it("DELETE_TASK removes the matching task", () => {
    const result = taskReducer([a, b], {
      type: "DELETE_TASK",
      payload: { id: "a" },
    });
    expect(result).toEqual([b]);
  });

  it("TOGGLE_COMPLETE flips between todo and done", () => {
    const done = taskReducer([a], {
      type: "TOGGLE_COMPLETE",
      payload: { id: "a" },
    });
    expect(done[0].status).toBe("done");

    const backToTodo = taskReducer(done, {
      type: "TOGGLE_COMPLETE",
      payload: { id: "a" },
    });
    expect(backToTodo[0].status).toBe("todo");
  });

  it("returns a new array and leaves the original state untouched", () => {
    const state = [a, b];
    const result = taskReducer(state, {
      type: "DELETE_TASK",
      payload: { id: "a" },
    });
    expect(result).not.toBe(state);
    expect(state).toHaveLength(2);
  });
});
