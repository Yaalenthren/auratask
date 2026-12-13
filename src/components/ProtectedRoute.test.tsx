import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { useAuthStore } from "../store/authStore";

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/tasks" element={<p>Secret tasks</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  useAuthStore.setState({ token: null, user: null });
});

describe("ProtectedRoute", () => {
  it("redirects a visitor without a token to the login page", () => {
    renderAt("/tasks");

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Secret tasks")).not.toBeInTheDocument();
  });

  it("shows the protected page when a token is present", () => {
    useAuthStore.setState({
      token: "demo-token-test",
      user: { name: "Demo User", email: "demo@auratask.app" },
    });

    renderAt("/tasks");

    expect(screen.getByText("Secret tasks")).toBeInTheDocument();
    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
  });
});
