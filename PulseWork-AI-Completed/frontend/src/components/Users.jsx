import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";

const API_URL = "http://localhost:3000/api/users";
const emptyForm = { name: "", email: "", password: "", role: "member" };
const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { token, user: currentUser } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!Array.isArray(response.data)) {
          throw new Error("Unexpected response from users API");
        }
        setUsers(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchUsers();
    } else {
      setError("Please login first");
      setLoading(false);
    }
  }, [token]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingUser(null);
    setMessage("");
  };

  const handleEdit = (user) => {
    setError("");
    setMessage("");
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (editingUser) {
        const response = await axios.put(
          `${API_URL}/${editingUser.id}`,
          form,
          config
        );
        setUsers((current) =>
          current.map((user) =>
            user.id === editingUser.id ? response.data.user : user
          )
        );
        setMessage("User updated successfully");
      } else {
        const response = await axios.post(API_URL, form, config);
        setUsers((current) => [...current, response.data.user]);
        setMessage("User created successfully");
      }
      setForm(emptyForm);
      setEditingUser(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (editingUser ? "Failed to update user" : "Failed to create user")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name}'s account? This cannot be undone.`)) {
      return;
    }

    setError("");
    setMessage("");
    try {
      await axios.delete(`${API_URL}/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((current) => current.filter((item) => item.id !== user.id));
      if (editingUser?.id === user.id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    }
  };

  const currentUserId = currentUser?._id || currentUser?.id;

  return (
    <section>
      <header className="mb-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-800">
          Team directory
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Users Management
        </h1>
      </header>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 text-xl font-semibold text-slate-800">
          {editingUser ? "Update User" : "Add New User"}
        </h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1.2fr_1fr_180px_auto]"
        >
          <div>
            <label
              htmlFor="user-name"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Name
            </label>
            <input
              id="user-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter name"
              autoComplete="name"
              className={inputClassName}
              required
            />
          </div>
          <div>
            <label
              htmlFor="user-email"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Email
            </label>
            <input
              id="user-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
              autoComplete="email"
              className={inputClassName}
              required
            />
          </div>
          <div>
            <label
              htmlFor="user-password"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Password{editingUser ? " (optional)" : ""}
            </label>
            <input
              id="user-password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder={editingUser ? "Leave blank to keep current" : "At least 8 characters"}
              autoComplete="new-password"
              minLength={8}
              className={inputClassName}
              required={!editingUser}
            />
          </div>
          <div>
            <label
              htmlFor="user-role"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Role
            </label>
            <select
              id="user-role"
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClassName}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : editingUser ? "Update User" : "Add User"}
            </button>
            {editingUser && (
              <button
                type="button"
                onClick={resetForm}
                className="whitespace-nowrap rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && (
          <p className="mt-4 text-sm font-medium text-emerald-700" role="status">
            {message}
          </p>
        )}
        {error && (
          <p
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-800">
          Users List ({users.length})
        </h2>
        {loading ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No users yet. Add the first user above.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead className="bg-blue-950 text-white">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold">ID</th>
                    <th className="px-4 py-3 text-sm font-semibold">Name</th>
                    <th className="px-4 py-3 text-sm font-semibold">Email</th>
                    <th className="px-4 py-3 text-sm font-semibold">Role</th>
                    <th className="px-4 py-3 text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {users.map((user) => {
                    const isCurrentUser =
                      String(currentUserId || "") === String(user.id);

                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-blue-50/60"
                      >
                        <td className="max-w-48 break-all px-4 py-3 font-mono text-xs text-slate-600">
                          {user.id}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-slate-800">
                          {user.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          {user.email}
                        </td>
                        <td className="px-4 py-3 text-sm capitalize text-slate-700">
                          {user.role}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(user)}
                              className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(user)}
                              disabled={isCurrentUser}
                              title={isCurrentUser ? "You cannot delete your own account" : undefined}
                              className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </section>
  );
};

export default Users;
