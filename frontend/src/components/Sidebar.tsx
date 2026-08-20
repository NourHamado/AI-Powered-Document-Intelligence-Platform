import { NavLink } from "react-router-dom";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">D</div>

        <div>
          <h2>DocMind</h2>
          <span>Document Intelligence</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
          onClick={onClose}
        >
          <span>⌂</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/documents"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
          onClick={onClose}
        >
          <span>▤</span>
          Documents
        </NavLink>

        <NavLink
          to="/upload"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
          onClick={onClose}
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
          onClick={onClose}
        >
          <span>⚙</span>
          Settings
        </NavLink>

        <div className="sidebar-user">
          <div className="avatar">NH</div>

          <div>
            <strong>Nour Hamado</strong>
            <span>Developer</span>
          </div>
        </div>
      </div>
    </aside>
  );
}