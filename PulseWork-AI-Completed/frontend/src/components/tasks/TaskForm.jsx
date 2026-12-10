import { useEffect, useState } from "react";
import api from "../../api";
import { useAuth } from "../../context/AuthProvider";

const TaskForm = ({ onTaskCreated }) => {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(Boolean(token));

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "pending",
    assignedTo: user?._id || user?.id || "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const selectedAssignee =
    form.assignedTo || user?._id || user?.id || users[0]?.id || "";

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/api/users");
        setUsers(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load users");
      } finally {
        setLoadingUsers(false);
      }
    };

    if (token) {
      fetchUsers();
    }
  }, [token]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await api.post("/api/tasks", {
        ...form,
        assignedTo: selectedAssignee,
      });

      onTaskCreated(response.data.task || response.data);
      setForm({
        title: "",
        description: "",
        status: "pending",
        assignedTo: user?._id || user?.id || "",
      });

      setMessage("Task created successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to create task"
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow space-y-4">
      <h2 className="text-xl font-bold">Create New Task</h2>

      <input
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Task title"
        className="w-full border p-3 rounded"
        required
      />

      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        placeholder="Task description"
        className="w-full border p-3 rounded"
      />

      <select
        name="assignedTo"
        value={selectedAssignee}
        onChange={handleChange}
        className="w-full border p-3 rounded"
        required
        disabled={loadingUsers}
      >
        <option value="" disabled>
          {loadingUsers ? "Loading users..." : "Select an assignee"}
        </option>
        {users.map((userOption) => (
          <option key={userOption.id} value={userOption.id}>
            {userOption.name} ({userOption.email})
          </option>
        ))}
      </select>

      <select
        name="status"
        value={form.status}
        onChange={handleChange}
        className="w-full border p-3 rounded"
      >
        <option value="pending">Pending</option>
        <option value="in-progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      {message && <p className="text-green-600">{message}</p>}
      {error && <p className="text-red-500">{error}</p>}

      <button
        type="submit"
        className="rounded-lg bg-blue-900 px-5 py-3 text-white transition-colors hover:bg-blue-800"
      >
        Create Task
      </button>
    </form>
  );
};

export default TaskForm;