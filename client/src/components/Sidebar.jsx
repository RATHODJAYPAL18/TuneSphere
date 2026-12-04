import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <aside className="ts-sidebar">

      <NavLink to="/" className="ts-sidebar-brand">
        <span className="ts-sidebar-logo">♫</span>
        <strong>TuneSphere</strong>
      </NavLink>

      <p className="ts-sidebar-label">DISCOVER</p>

      <nav className="ts-sidebar-links">

        <NavLink to="/" end>
          <span>⌂</span> Home
        </NavLink>

      </nav>

      <p className="ts-sidebar-label">YOUR LIBRARY</p>

      <nav className="ts-sidebar-links">

        <NavLink to={isAuthenticated ? "/favorites" : "/login"}>
          <span>♡</span> Liked Songs
        </NavLink>

        <NavLink to={isAuthenticated ? "/playlists" : "/login"}>
          <span>♫</span> My Playlists
        </NavLink>

        {isAuthenticated && (
          <NavLink to="/profile">
            <span>♙</span> My Profile
          </NavLink>
        )}

        {isAdmin && (
          <NavLink to="/admin">
            <span>⚙</span> Admin Dashboard
          </NavLink>
        )}

      </nav>

      <div className="ts-sidebar-footer">
        <strong>TuneSphere</strong>
        <p>Your music, your universe.</p>
      </div>

    </aside>
  );
}

export default Sidebar;
