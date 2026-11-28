import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import TasksPage from "./pages/TasksPage";
import TaskDetailsPage from "./pages/TaskDetailsPage";
import TaskFormPage from "./pages/TaskFormPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import TaskDataGate from "./components/TaskDataGate";

export default function App() {
  // temporary: replaced by an auth context in the state lesson
  const [currentUser, setCurrentUser] = useState<string | null>(
    "alex.morgan@company.com",
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <Layout user={currentUser} onLogout={() => setCurrentUser(null)} />
          }
        >
          <Route
            path="/login"
            element={currentUser ? <Navigate to="/" replace /> : <LoginPage />}
          />

          <Route
            element={<ProtectedRoute isAuthenticated={currentUser !== null} />}
          >
            <Route element={<TaskDataGate />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tasks/new" element={<TaskFormPage />} />
              <Route path="/tasks/:id" element={<TaskDetailsPage />} />
              <Route path="/tasks/:id/edit" element={<TaskFormPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
