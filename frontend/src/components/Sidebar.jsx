import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();
  const role = (localStorage.getItem("role") || "member").toLowerCase();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    window.location.href = "/";
  };

  return (
    <aside style={styles.sidebar}>
      <div>
        <h1 style={styles.logo}>TeamTask</h1>
        <p style={styles.roleLabel}>{role === "admin" ? "Admin workspace" : "Member workspace"}</p>
      </div>

      <nav style={styles.nav}>
        <NavItem to="/dashboard" label="Dashboard" active={location.pathname === "/dashboard"} />
        <NavItem to="/projects" label="Projects" active={location.pathname === "/projects"} />
        <NavItem to="/tasks" label="Tasks" active={location.pathname === "/tasks"} />
      </nav>

      <button type="button" onClick={logout} style={styles.logout}>
        Logout
      </button>
    </aside>
  );
}

function NavItem({ to, label, active }) {
  return (
    <Link to={to} style={active ? styles.navItemActive : styles.navItem}>
      {label}
    </Link>
  );
}

const styles = {
  sidebar: {
    width: "250px",
    minHeight: "100vh",
    padding: "28px 22px",
    background: "#111827",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
    gap: "34px",
    boxSizing: "border-box",
  },
  logo: {
    margin: 0,
    fontSize: "26px",
    fontWeight: 800,
  },
  roleLabel: {
    margin: "8px 0 0",
    color: "#9ca3af",
    fontSize: "14px",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  navItem: {
    color: "#d1d5db",
    textDecoration: "none",
    padding: "12px 14px",
    borderRadius: "8px",
    fontWeight: 700,
  },
  navItemActive: {
    color: "#ffffff",
    textDecoration: "none",
    padding: "12px 14px",
    borderRadius: "8px",
    background: "#2563eb",
    fontWeight: 800,
  },
  logout: {
    marginTop: "auto",
    width: "100%",
    padding: "11px 14px",
    border: "1px solid #374151",
    borderRadius: "8px",
    background: "#1f2937",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: 800,
  },
};
