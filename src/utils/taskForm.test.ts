import {
  EMPTY_FORM,
  LIMITS,
  parseTags,
  toNewTaskInput,
  validateTaskForm,
  type TaskFormValues,
} from "./taskForm";

// A form that passes every rule. Each test breaks exactly one thing.
const validForm: TaskFormValues = {
  ...EMPTY_FORM,
  title: "Write report",
  dueDate: "2099-12-31",
};

describe("validateTaskForm", () => {
  it("returns no errors for a valid form", () => {
    expect(validateTaskForm(validForm, false)).toEqual({});
  });

  it("requires a title", () => {
    const errors = validateTaskForm({ ...validForm, title: "   " }, false);
    expect(errors.title).toBe("Title is required.");
  });

  it("rejects a title that is too short or too long", () => {
    const short = validateTaskForm({ ...validForm, title: "ab" }, false);
    expect(short.title).toMatch(/at least 3 characters/);

    const long = validateTaskForm(
      { ...validForm, title: "x".repeat(LIMITS.titleMax + 1) },
      false,
    );
    expect(long.title).toMatch(/80 characters or fewer/);
  });

  it("requires a due date", () => {
    const errors = validateTaskForm({ ...validForm, dueDate: "" }, false);
    expect(errors.dueDate).toBe("Please choose a due date.");
  });

  it("rejects a past due date when creating but allows it when editing", () => {
    const past = { ...validForm, dueDate: "2000-01-01" };
    expect(validateTaskForm(past, false).dueDate).toBe(
      "Due date cannot be in the past.",
    );
    expect(validateTaskForm(past, true).dueDate).toBeUndefined();
  });

  it("rejects too many tags", () => {
    const errors = validateTaskForm(
      { ...validForm, tags: "a, b, c, d, e, f" },
      false,
    );
    expect(errors.tags).toBe("Use at most 5 tags.");
  });
});

describe("parseTags", () => {
  it("trims whitespace and drops empty entries", () => {
    expect(parseTags(" uni , ,urgent,, ")).toEqual(["uni", "urgent"]);
  });
});

describe("toNewTaskInput", () => {
  it("trims the title and omits a blank description", () => {
    const input = toNewTaskInput({
      ...validForm,
      title: "  Write report  ",
      description: "   ",
      tags: "uni, urgent",
    });
    expect(input.title).toBe("Write report");
    expect(input.description).toBeUndefined();
    expect(input.tags).toEqual(["uni", "urgent"]);
  });
});
