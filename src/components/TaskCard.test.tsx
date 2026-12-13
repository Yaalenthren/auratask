import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import TaskCard from "./TaskCard";
import { makeTask } from "../test/fixtures";

function renderCard(
  props: Partial<React.ComponentProps<typeof TaskCard>> = {},
) {
  const task = props.task ?? makeTask();
  return render(
    <MemoryRouter>
      <TaskCard task={task} {...props} />
    </MemoryRouter>,
  );
}

describe("TaskCard", () => {
  it("shows the title as a link, the due date and the tags", () => {
    renderCard({
      task: makeTask({
        id: "7",
        title: "Write report",
        tags: ["uni", "urgent"],
      }),
    });

    const link = screen.getByRole("link", { name: "Write report" });
    expect(link).toHaveAttribute("href", "/tasks/7");
    expect(screen.getByText("Due 2027-01-10")).toBeInTheDocument();
    expect(screen.getByText("uni")).toBeInTheDocument();
    expect(screen.getByText("urgent")).toBeInTheDocument();
  });

  it("links to the edit page", () => {
    renderCard({ task: makeTask({ id: "7", title: "Write report" }) });

    expect(
      screen.getByRole("link", { name: 'Edit "Write report"' }),
    ).toHaveAttribute("href", "/tasks/7/edit");
  });

  it("only shows the checkbox when onToggleDone is given, and calls it with the id", async () => {
    const user = userEvent.setup();
    const onToggleDone = vi.fn();

    const { unmount } = renderCard({ task: makeTask({ id: "7" }) });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    unmount();

    renderCard({ task: makeTask({ id: "7" }), onToggleDone });
    await user.click(screen.getByRole("checkbox"));
    expect(onToggleDone).toHaveBeenCalledWith("7");
  });

  it("checks the box for a done task", () => {
    renderCard({ task: makeTask({ status: "done" }), onToggleDone: vi.fn() });
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("only shows Delete when onDelete is given, and passes the whole task", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const task = makeTask({ title: "Write report" });

    const { unmount } = renderCard({ task });
    expect(
      screen.queryByRole("button", { name: /delete/i }),
    ).not.toBeInTheDocument();
    unmount();

    renderCard({ task, onDelete });
    await user.click(
      screen.getByRole("button", { name: 'Delete "Write report"' }),
    );
    expect(onDelete).toHaveBeenCalledWith(task);
  });
});
