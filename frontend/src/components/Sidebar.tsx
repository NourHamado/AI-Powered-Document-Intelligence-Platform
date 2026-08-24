import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Sidebar(){

  const {
    logout,
  } = useAuth();
  
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          D
        </div>

        <div>
          <strong>DocIntel</strong>
          <span>Document Intelligence</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
          <span>⌂</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/documents"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
          <span>▤</span>
          Documents
        </NavLink>

        <NavLink
          to="/upload"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
          <span>↑</span>
          Upload
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
          <span>⚙</span>
          Settings
        </NavLink>

        <button
          className="nav-item logout-button"
          onClick={logout}
        >
          <span>↪</span>
          Log out
        </button>
      </div>
    </aside>
  );
}