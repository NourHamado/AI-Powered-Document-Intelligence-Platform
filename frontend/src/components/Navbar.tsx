import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate =
    useNavigate();

  const {
    logoutUser,
  } = useAuth();

  function handleLogout() {
    logoutUser();

    navigate("/login");
  }

  return (
    <nav>
      <button
        onClick={handleLogout}
      >
        Logout
      </button>
    </nav>
  );
}