import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const role = (localStorage.getItem("role") || "member").toLowerCase();
  const isAdmin = role === "admin";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    window.location.href = "/";
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [projectRes, taskRes] = await Promise.all([
          API.get("/projects"),
          API.get("/tasks"),
        ]);

        setProjects(projectRes.data || []);
        setTasks(taskRes.data || []);
      } catch (err) {
        console.error("DASHBOARD ERROR:", err);
        setError("Unable to load dashboard data. Please make sure the backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = useMemo(() => {
    const today = new Date();
    const completed = tasks.filter((task) => task.status === "completed").length;
    const pending = tasks.filter((task) => task.status !== "completed").length;
    const overdue = tasks.filter((task) => {
      if (!task.due_date || task.status === "completed") return false;
      return new Date(task.due_date) < today;
    }).length;

    return {
      projects: projects.length,
      totalTasks: tasks.length,
      completed,
      pending,
      overdue,
      completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    };
  }, [projects, tasks]);

  return (
    <div style={styles.page}>
      <Sidebar />

      <main style={styles.main}>
        <section style={styles.header}>
          <div>
            <p style={styles.eyebrow}>{isAdmin ? "Admin Dashboard" : "Dashboard"}</p>
            <h2 style={styles.title}>{isAdmin ? "Project control center" : "My work dashboard"}</h2>
            <p style={styles.subtitle}>
              {isAdmin
                ? "Monitor projects, assignments, task progress, and overdue work from one place."
                : "Track your assigned work, progress, and upcoming deadlines."}
            </p>
          </div>

          <div style={styles.headerActions}>
            {isAdmin && <Link style={styles.primaryButton} to="/projects">Manage Projects</Link>}
            <Link style={styles.secondaryButton} to="/tasks">View Tasks</Link>
            <button type="button" onClick={logout} style={styles.logoutButton}>
              Logout
            </button>
          </div>
        </section>

        {error && <div style={styles.error}>{error}</div>}

        <section style={styles.statGrid}>
          <StatCard label="Projects" value={stats.projects} tone="blue" />
          <StatCard label="Total Tasks" value={stats.totalTasks} tone="violet" />
          <StatCard label="Completed" value={stats.completed} tone="green" />
          <StatCard label="Pending" value={stats.pending} tone="amber" />
          <StatCard label="Overdue" value={stats.overdue} tone="red" />
          <StatCard label="Progress" value={`${stats.completionRate}%`} tone="cyan" />
        </section>

        <section style={styles.contentGrid}>
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>{isAdmin ? "Recent Tasks" : "My Recent Tasks"}</h3>
              <span style={styles.panelMeta}>{tasks.length} total</span>
            </div>

            {loading ? (
              <p style={styles.emptyText}>Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <p style={styles.emptyText}>No tasks created yet.</p>
            ) : (
              <div style={styles.list}>
                {tasks.slice(0, 6).map((task) => (
                  <div key={task.id} style={styles.taskRow}>
                    <div>
                      <h4 style={styles.itemTitle}>{task.title}</h4>
                      <p style={styles.itemMeta}>
                        Due {formatDate(task.due_date)} · Project #{task.project_id}
                      </p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>Projects</h3>
              <span style={styles.panelMeta}>{projects.length} active</span>
            </div>

            {loading ? (
              <p style={styles.emptyText}>Loading projects...</p>
            ) : projects.length === 0 ? (
              <p style={styles.emptyText}>No projects available.</p>
            ) : (
              <div style={styles.list}>
                {projects.slice(0, 5).map((project) => (
                  <div key={project.id} style={styles.projectRow}>
                    <div>
                      <h4 style={styles.itemTitle}>{project.title}</h4>
                      <p style={styles.itemMeta}>{project.description || "No description added"}</p>
                    </div>
                    <span style={styles.projectId}>#{project.id}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <div style={{ ...styles.statCard, borderTopColor: tones[tone] }}>
      <p style={styles.statLabel}>{label}</p>
      <strong style={styles.statValue}>{value}</strong>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = status || "pending";
  const isDone = normalized === "completed";

  return (
    <span style={isDone ? styles.doneBadge : styles.pendingBadge}>
      {normalized}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "not set";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const tones = {
  blue: "#2563eb",
  violet: "#7c3aed",
  green: "#16a34a",
  amber: "#d97706",
  red: "#dc2626",
  cyan: "#0891b2",
};

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#f5f7fb",
    color: "#111827",
  },
  sidebar: {
    width: "250px",
    minHeight: "100vh",
    padding: "28px 22px",
    background: "#111827",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
    gap: "34px",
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
  },
  navItemActive: {
    color: "#ffffff",
    textDecoration: "none",
    padding: "12px 14px",
    borderRadius: "8px",
    background: "#2563eb",
  },
  main: {
    flex: 1,
    padding: "32px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "24px",
  },
  eyebrow: {
    margin: "0 0 8px",
    color: "#2563eb",
    fontSize: "13px",
    fontWeight: 800,
    textTransform: "uppercase",
  },
  title: {
    margin: 0,
    fontSize: "32px",
    lineHeight: 1.15,
  },
  subtitle: {
    margin: "10px 0 0",
    color: "#6b7280",
    maxWidth: "620px",
  },
  headerActions: {
    display: "flex",
    gap: "10px",
  },
  primaryButton: {
    background: "#2563eb",
    color: "#ffffff",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "11px 16px",
    fontWeight: 700,
  },
  secondaryButton: {
    background: "#ffffff",
    color: "#111827",
    textDecoration: "none",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    padding: "11px 16px",
    fontWeight: 700,
  },
  logoutButton: {
    background: "#111827",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "11px 16px",
    fontWeight: 800,
    cursor: "pointer",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    padding: "12px 14px",
    marginBottom: "18px",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(6, minmax(120px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
  },
  statCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderTop: "4px solid",
    borderRadius: "8px",
    padding: "18px",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
  },
  statLabel: {
    margin: "0 0 10px",
    color: "#6b7280",
    fontSize: "14px",
  },
  statValue: {
    fontSize: "28px",
  },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "1.35fr 1fr",
    gap: "20px",
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
  },
  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  panelTitle: {
    margin: 0,
    fontSize: "18px",
  },
  panelMeta: {
    color: "#6b7280",
    fontSize: "13px",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  taskRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "14px",
    padding: "14px",
    border: "1px solid #eef2f7",
    borderRadius: "8px",
  },
  projectRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "14px",
    padding: "14px",
    border: "1px solid #eef2f7",
    borderRadius: "8px",
  },
  itemTitle: {
    margin: "0 0 6px",
    fontSize: "15px",
  },
  itemMeta: {
    margin: 0,
    color: "#6b7280",
    fontSize: "13px",
  },
  doneBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  pendingBadge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  projectId: {
    color: "#2563eb",
    fontWeight: 800,
  },
  emptyText: {
    margin: 0,
    color: "#6b7280",
  },
};
