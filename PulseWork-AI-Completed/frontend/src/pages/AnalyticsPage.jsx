import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";
import { useTaskAnalytics } from "../context/TaskAnalyticsContext";
import AISummaryForm from "../components/analytics/AISummaryForm";

const AnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { token } = useAuth();
  const { counts, setTasks } = useTaskAnalytics();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/tasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const fetchedTasks = Array.isArray(response.data)
          ? response.data
          : response.data.tasks || [];
        setTasks(fetchedTasks);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load task analytics");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchTasks();
    else {
      setError("Please login first");
      setLoading(false);
    }
  }, [token, setTasks]);

  const metrics = [
    { label: "Total tasks", value: counts.total },
    { label: "To do", value: counts.todo },
    {
      label: "In progress",
      value: counts.inProgress,
    },
    {
      label: "Completed",
      value: counts.completed,
    },
  ];

  return (
    <div className="min-h-screen bg-white p-6">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-700">
          Workspace overview
        </p>
        <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="mt-2 text-slate-500">
          Track your task progress at a glance.
        </p>
      </header>

      <AISummaryForm />

      {loading ? (
        <p className="mt-6 p-2">Loading task analytics...</p>
      ) : error ? (
        <p className="mt-6 rounded bg-red-50 p-3 text-red-600" role="alert">
          {error}
        </p>
      ) : (
        <section
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Task totals"
        >
          {metrics.map(({ label, value }) => (
            <article
              key={label}
              className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-3 text-3xl font-bold text-blue-950">{value}</p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};

export default AnalyticsPage;
