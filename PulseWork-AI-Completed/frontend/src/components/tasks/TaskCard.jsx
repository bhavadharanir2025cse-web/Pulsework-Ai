import { useState } from "react";
import api from "../../api";
import { useAuth } from "../../context/AuthProvider";

const TaskCard = ({ task, onTaskUpdated, onTaskDeleted }) => {
  const { token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: task.title,
    description: task.description || "",
    status: task.status,
    assignedTo: task.assignedTo || task.UserId,
  });

  const [error, setError] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await api.put(
        `http://localhost:3000/api/tasks/${task._id}`,
        form,
        { headers }
      );

      onTaskUpdated(response.data.task || response.data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await api.delete(
        `http://localhost:3000/api/tasks/${task._id}`,
        { headers }
      );

      onTaskDeleted(task._id);
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow">
      {editing ? (
        <form onSubmit={handleUpdate} className="space-y-3">
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />

          <p className="text-sm text-slate-600">
            Assigned to: {task.owner || "Unassigned"}
          </p>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <button className="bg-green-600 text-white px-4 py-2 rounded">
            Save
          </button>

          <button
            type="button"
            onClick={() => setEditing(false)}
            className="bg-gray-500 text-white px-4 py-2 rounded ml-2"
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <h2 className="text-lg font-bold">{task.title}</h2>
          <p>{task.description}</p>
          <p>Status: {task.status}</p>
          <p>Assigned to: {task.owner || "Unassigned"}</p>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setEditing(true)}
              className="rounded-lg bg-blue-900 px-4 py-2 text-white transition-colors hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Edit
            </button>

            <button
              onClick={handleDelete}
              className="rounded-lg bg-rose-700 px-4 py-2 text-white transition-colors hover:bg-rose-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Delete
            </button>
          </div>
        </>
      )}

      {error && <p className="text-red-500 mt-3">{error}</p>}
    </div>
  );
};

export default TaskCard;