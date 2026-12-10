import { useAuth } from "../../context/AuthProvider";
import { useNavigate, Link } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="flex items-center justify-between bg-blue-950 px-6 py-4 text-white">
      <Link to="/tasks" className="text-xl font-bold">
        PulseWork AI
      </Link>

      <div className="flex items-center gap-5">
        <span className="hidden text-sm text-blue-100 sm:inline">
          {user?.email || "User"}
        </span>

        <button
          onClick={handleLogout}
          className="rounded-lg border border-blue-300/40 px-4 py-2 text-sm font-medium transition-colors hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;