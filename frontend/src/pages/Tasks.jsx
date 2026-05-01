import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    title: "",
    project_id: "",
    assigned_to: localStorage.getItem("userId") || "",
    due_date: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const role = (localStorage.getItem("role") || "member").toLowerCase();
  const isAdmin = role === "admin";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const [taskRes, projectRes, usersRes] = await Promise.all([
          API.get("/tasks"),
          API.get("/projects"),
          isAdmin ? API.get("/users") : Promise.resolve({ data: [] }),
        ]);
        setTasks(taskRes.data || []);
        setProjects(projectRes.data || []);
        setUsers(usersRes.data || []);
      } catch (err) {
        console.error("TASK PAGE ERROR:", err);
        setError("Unable to load tasks. Please make sure backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAdmin]);

  const projectById = useMemo(() => {
    return projects.reduce((map, project) => {
      map[project.id] = project.title;
      return map;
    }, {});
  }, [projects]);

  const createTask = async (event) => {
    event.preventDefault();

    try {
      await API.post("/tasks", {
        ...form,
        project_id: Number(form.project_id),
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      });
      setForm({
        title: "",
        project_id: "",
        assigned_to: localStorage.getItem("userId") || "",
        due_date: "",
      });
      const taskRes = await API.get("/tasks");
      setTasks(taskRes.data || []);
    } catch (err) {
      console.error("CREATE TASK ERROR:", err);
      setError("Only admins can create tasks. Check project and assignee details.");
    }
  };

  const updateStatus = async (taskId, status) => {
    try {
      await API.put(`/tasks/${taskId}`, { status });
      setTasks((current) =>
        current.map((task) => (task.id === taskId ? { ...task, status } : task))
      );
    } catch (err) {
      console.error("UPDATE TASK ERROR:", err);
      setError("Unable to update task status. Members can update only their assigned tasks.");
    }
  };

  return (
    <div style={styles.page}>
      <Sidebar />

      <main style={styles.main}>
        <section style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Task Tracking</p>
            <h1 style={styles.title}>Tasks</h1>
            <p style={styles.subtitle}>
              {isAdmin
                ? "Create assignments, track status, and watch deadlines."
                : "Review your assigned tasks and keep your status updated."}
            </p>
          </div>
        </section>

        {error && <div style={styles.error}>{error}</div>}

        <section style={styles.grid}>
          {isAdmin ? (
            <form onSubmit={createTask} style={styles.formPanel}>
              <h2 style={styles.panelTitle}>Create Task</h2>

              <label style={styles.label}>
                Task title
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  style={styles.input}
                  placeholder="Prepare dashboard demo"
                  required
                />
              </label>

              <label style={styles.label}>
                Project
                <select
                  value={form.project_id}
                  onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                  style={styles.input}
                  required
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.title}
                    </option>
                  ))}
                </select>
              </label>

              <label style={styles.label}>
                Assign to
                <select
                  value={form.assigned_to}
                  onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                  style={styles.input}
                  required
                >
                  <option value="">Select member</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.role}) - {user.email}
                    </option>
                  ))}
                </select>
              </label>

              <label style={styles.label}>
                Due date
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                  style={styles.input}
                  required
                />
              </label>

              <button type="submit" style={styles.primaryButton}>Add Task</button>
            </form>
          ) : (
            <div style={styles.formPanel}>
              <h2 style={styles.panelTitle}>Member Access</h2>
              <p style={styles.helpText}>
                You can view only tasks assigned to you and update their status. Project and task creation is admin-only.
              </p>
            </div>
          )}

          <div style={styles.listPanel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.panelTitle}>{isAdmin ? "All Tasks" : "My Tasks"}</h2>
              <span style={styles.count}>{tasks.length} tasks</span>
            </div>

            {loading ? (
              <p style={styles.emptyText}>Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <p style={styles.emptyText}>
                {isAdmin ? "No tasks found." : "No tasks assigned to you yet."}
              </p>
            ) : (
              <div style={styles.taskList}>
                {tasks.map((task) => (
                  <article key={task.id} style={styles.taskCard}>
                    <div>
                      <h3 style={styles.cardTitle}>{task.title}</h3>
                      <p style={styles.cardText}>
                        {projectById[task.project_id] || `Project #${task.project_id}`} - Due {formatDate(task.due_date)}
                      </p>
                      <p style={styles.assignee}>Assigned to user #{task.assigned_to || "not set"}</p>
                    </div>

                    <div style={styles.statusArea}>
                      <StatusBadge status={task.status} />
                      <select
                        value={task.status || "pending"}
                        onChange={(e) => updateStatus(task.id, e.target.value)}
                        style={styles.statusSelect}
                      >
                        <option value="pending">pending</option>
                        <option value="in-progress">in-progress</option>
                        <option value="completed">completed</option>
                      </select>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = status || "pending";
  const style = normalized === "completed" ? styles.doneBadge : styles.pendingBadge;
  return <span style={style}>{normalized}</span>;
}

function formatDate(value) {
  if (!value) return "not set";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#f5f7fb",
    color: "#111827",
  },
  main: {
    flex: 1,
    padding: "32px",
  },
  header: {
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
  },
  subtitle: {
    margin: "8px 0 0",
    color: "#6b7280",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "360px 1fr",
    gap: "20px",
    alignItems: "start",
  },
  formPanel: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
  },
  listPanel: {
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
    marginBottom: "16px",
  },
  panelTitle: {
    margin: 0,
    fontSize: "18px",
  },
  count: {
    color: "#6b7280",
    fontSize: "13px",
  },
  label: {
    display: "block",
    marginTop: "16px",
    color: "#374151",
    fontSize: "14px",
    fontWeight: 800,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    marginTop: "8px",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    outline: "none",
    background: "#ffffff",
  },
  primaryButton: {
    width: "100%",
    marginTop: "18px",
    padding: "12px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 800,
  },
  helpText: {
    margin: "12px 0 0",
    color: "#6b7280",
    fontSize: "14px",
    lineHeight: 1.6,
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  taskCard: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    border: "1px solid #eef2f7",
    borderRadius: "8px",
    padding: "16px",
  },
  cardTitle: {
    margin: "0 0 8px",
    fontSize: "17px",
  },
  cardText: {
    margin: 0,
    color: "#6b7280",
    fontSize: "14px",
  },
  assignee: {
    margin: "8px 0 0",
    color: "#9ca3af",
    fontSize: "13px",
  },
  statusArea: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "10px",
    minWidth: "150px",
  },
  statusSelect: {
    width: "140px",
    padding: "9px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    background: "#ffffff",
  },
  doneBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 800,
  },
  pendingBadge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 800,
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    padding: "12px 14px",
    marginBottom: "18px",
  },
  emptyText: {
    margin: 0,
    color: "#6b7280",
  },
};
