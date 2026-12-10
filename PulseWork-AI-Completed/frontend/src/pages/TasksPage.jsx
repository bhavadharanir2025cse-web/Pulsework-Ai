
import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthProvider";
import TaskCard from "../components/tasks/TaskCard";
import { Link } from "react-router-dom";
import { useTaskAnalytics } from "../context/TaskAnalyticsContext";

const TasksPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { token } = useAuth();
  const { tasks, setTasks } = useTaskAnalytics();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get("/api/tasks");

        const fetchedTasks = Array.isArray(response.data)
          ? response.data
          : response.data.tasks || [];

        setTasks(fetchedTasks);

      } catch (err) {
        console.error("Fetch Tasks Error:", err);

        setError(
          err.response?.data?.message || "Failed to load tasks"
        );

      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchTasks();
    } else {
      setError("Please login first");
      setLoading(false);
    }
  }, [token, setTasks]);

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) =>
        task._id === updatedTask._id ? updatedTask : task
      )
    );
  };

  const handleTaskDeleted = (id) => {
    setTasks((prev) =>
      prev.filter((task) => task._id !== id)
    );
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Tasks</h1>

        <Link
          to="/create-task"
          className="rounded-lg bg-blue-900 px-4 py-2 text-white transition-colors hover:bg-blue-800"
        >
          + Create Task
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-red-600" role="alert">
          {error}
          {error.toLowerCase().includes("token") &&
            " Please log out and sign in again to reload your tasks."}
        </p>
      )}

      {loading ? (
        <p className="p-6">Loading tasks...</p>
      ) : error ? null : tasks.length === 0 ? (
        <p>No tasks available.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onTaskUpdated={handleTaskUpdated}
              onTaskDeleted={handleTaskDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TasksPage;
