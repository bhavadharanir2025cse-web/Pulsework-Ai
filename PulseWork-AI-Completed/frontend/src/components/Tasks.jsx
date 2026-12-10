import { useEffect, useState } from "react";
import axios from "axios";
const API_URL = "http://localhost:3000/api/tasks";
const emptyForm = { title: "", description: "", status: "", owner: "" };
function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const getTasks = async () => {
    try { setError(""); const response = await axios.get(API_URL); setTasks(response.data); }
    catch { setError("Cannot connect to the backend. Please start the backend server."); }
    finally { setLoading(false); }
  };
  useEffect(() => { getTasks(); }, []);
  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editingId !== null) await axios.put(`${API_URL}/${editingId}`, form);
      else await axios.post(API_URL, form);
      setForm(emptyForm); setEditingId(null); getTasks();
    } catch { setError("Unable to save task. Please try again."); }
  };
  const handleEdit = (task) => {
    setForm({ title: task.title || "", description: task.description || "", status: task.status || "todo", owner: task.owner || "" });
    setEditingId(task._id); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try { await axios.delete(`${API_URL}/${id}`); getTasks(); }
    catch { setError("Unable to delete task. Please try again."); }
  };
  const cancelEdit = () => { setForm(emptyForm); setEditingId(null); };
  return (
    <section>
      <div className="page-heading"><div><p className="eyebrow">WORK MANAGEMENT</p><h2>Tasks</h2><p className="muted">Create, update and track your team's tasks.</p></div></div>
      <div className="content-grid">
        <section className="panel form-panel">
          <h3>{editingId !== null ? "Edit task" : "Add a new task"}</h3><p className="muted small">Enter the task details below.</p>
          <form onSubmit={handleSubmit}>
            <label>Task title</label><input name="title" value={form.title} onChange={handleChange} placeholder="Eg. Complete dashboard" required />
            <label>Description</label><textarea name="description" value={form.description} onChange={handleChange} placeholder="Write a short description" rows="3" />
            <label>Status</label><input name="status" value={form.status} onChange={handleChange} placeholder="Enter status" required />
            <label>Assigned to</label><input name="owner" value={form.owner} onChange={handleChange} placeholder="Enter owner name" />
            <div className="form-actions"><button className="primary-button" type="submit">{editingId !== null ? "Update task" : "Add task"}</button>{editingId !== null && <button className="secondary-button" type="button" onClick={cancelEdit}>Cancel</button>}</div>
          </form>
        </section>
        <section className="tasks-section"><div className="section-title"><div><h3>All tasks</h3><p className="muted small">Your task list</p></div></div>
          {error && <p className="error-message">{error}</p>}
          {loading ? <p className="empty-state">Loading tasks...</p> : tasks.length === 0 ? <p className="empty-state">No tasks yet. Add your first task.</p> :
            <div className="card-list">{tasks.map((task) => <article className="task-card" key={task._id}>
              <div className="card-top"><span className={`status status-${task.status}`}>{task.status === "in-progress" ? "In progress" : task.status === "completed" ? "Completed" : task.status === "todo" ? "To do" : task.status}</span><span className="task-id">TASK-{task._id}</span></div>
              <h4>{task.title}</h4><p className="card-description">{task.description || "No description provided."}</p>
              <div className="card-meta"><span>Assigned to</span><strong>{task.owner || "Not assigned"}</strong></div>
              <div className="card-actions"><button className="edit-button" onClick={() => handleEdit(task)}>Edit</button><button className="delete-button" onClick={() => handleDelete(task._id)}>Delete</button></div>
            </article>)}</div>}
        </section>
      </div>
    </section>
  );
}
export default Tasks;
