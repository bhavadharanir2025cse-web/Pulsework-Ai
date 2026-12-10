import { createContext, useContext, useMemo, useState } from "react";

const TaskAnalyticsContext = createContext(null);

const getTaskCounts = (tasks) =>
  tasks.reduce(
    (counts, task) => {
      const status = String(task.status || "")
        .trim()
        .toLowerCase()
        .replace(/[\s_]+/g, "-");

      if (status === "todo" || status === "to-do" || status === "pending") {
        counts.todo += 1;
      } else if (status === "in-progress") {
        counts.inProgress += 1;
      } else if (status === "completed" || status === "done") {
        counts.completed += 1;
      }

      return counts;
    },
    { total: tasks.length, todo: 0, inProgress: 0, completed: 0 }
  );

export const TaskAnalyticsProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const counts = useMemo(() => getTaskCounts(tasks), [tasks]);

  return (
    <TaskAnalyticsContext.Provider
      value={{ counts, tasks, setTasks }}
    >
      {children}
    </TaskAnalyticsContext.Provider>
  );
};

export const useTaskAnalytics = () => {
  const context = useContext(TaskAnalyticsContext);

  if (!context) {
    throw new Error("useTaskAnalytics must be used within TaskAnalyticsProvider");
  }

  return context;
};
