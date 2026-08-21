import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const navigate =
    useNavigate();

  const {
    logoutUser,
  } = useAuth();

  function handleLogout() {
    logoutUser();

    navigate("/login", {
      replace: true,
    });
  }

  return (
    <header className="header">
      <button
        className="mobile-menu-button"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        ☰
      </button>

      <div className="header-search">
        <span>⌕</span>

        <input
          type="search"
          placeholder="Search documents..."
        />
      </div>

      <div className="header-actions">
        <Link
          to="/settings"
          className="header-link-button"
        >
          Settings
        </Link>

        <button className="icon-button" aria-label="Notifications">
          ♢
        </button>

        <button
          className="danger-button header-logout"
          onClick={handleLogout}
          type="button"
        >
          Logout
        </button>

        <div className="header-avatar">NH</div>
      </div>
    </header>
  );
}