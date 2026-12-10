
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <aside className="w-60 shrink-0 bg-blue-950 p-5 text-white">
      <h2 className="text-xl font-bold mb-8">Workspace</h2>

      <nav className="flex flex-col gap-4">
        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `rounded-lg p-3 transition-colors ${isActive ? "bg-blue-800" : "hover:bg-blue-900"}`
          }
        >
          My Tasks
        </NavLink>

        <NavLink
          to="/create-task"
          className={({ isActive }) =>
            `rounded-lg p-3 transition-colors ${isActive ? "bg-blue-800" : "hover:bg-blue-900"}`
          }
        >
          Create Task
        </NavLink>

        <NavLink
          to="/users"
          className={({ isActive }) =>
            `rounded-lg p-3 transition-colors ${isActive ? "bg-blue-800" : "hover:bg-blue-900"}`
          }
        >
          Users
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            `rounded-lg p-3 transition-colors ${isActive ? "bg-blue-800" : "hover:bg-blue-900"}`
          }
        >
          Analytics
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
