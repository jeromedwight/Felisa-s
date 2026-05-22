import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/AdminLayout.css";
import FelisasLogo from "../assets/Felisa's Logo.png";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("adminUser") || "{}");

  function handleLogout() {
    localStorage.removeItem("adminUser");
    localStorage.removeItem("adminToken");
    navigate("/login");
  }

  const linkClassName = ({ isActive }) =>
    isActive ? "admin-link active" : "admin-link";

  return (
    <div className="admin-layout">
      <button
        className="hamburger"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        ☰
      </button>
      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <img
                src={FelisasLogo}
                alt="Felisa's Grind and Brew logo"
                className="sidebar-logo-image"
              />
            </div>
            <div>
              <div className="sidebar-title">FELISA'S</div>
              <div className="sidebar-subtitle">ADMIN PANEL</div>
            </div>
          </div>
        </div>

        <nav className="admin-nav">
          <NavLink
            to="/admin/menu"
            className={linkClassName}
            onClick={() => setSidebarOpen(false)}
          >
            Menu Items
          </NavLink>
          <NavLink
            to="/admin/admins"
            className={linkClassName}
            onClick={() => setSidebarOpen(false)}
          >
            Admins
          </NavLink>
        </nav>

        <a
          href="/"
          className="admin-url admin-return-home"
          onClick={() => setSidebarOpen(false)}
        >
          Back to Home
        </a>

        <div className="admin-sidebar-footer">
          <div>Logged in as</div>
          <div className="admin-user">{user.email || user.name || "Admin"}</div>
          <button onClick={handleLogout} className="admin-signout-button">
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
