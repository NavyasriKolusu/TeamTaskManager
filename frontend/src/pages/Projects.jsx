import { useEffect, useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [membersByProject, setMembersByProject] = useState({});
  const [form, setForm] = useState({ title: "", description: "" });
  const [teamForm, setTeamForm] = useState({ projectId: "", userId: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = (localStorage.getItem("role") || "member").toLowerCase() === "admin";

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError("");
        const projectRes = await API.get("/projects");
        const projectList = projectRes.data || [];
        setProjects(projectList);

        const memberResults = await Promise.all(
          projectList.map((project) =>
            API.get(`/projects/${project.id}/members`).then((res) => [project.id, res.data || []])
          )
        );
        setMembersByProject(Object.fromEntries(memberResults));

        if (isAdmin) {
          const usersRes = await API.get("/users");
          setUsers(usersRes.data || []);
        }
      } catch (err) {
        console.error("PROJECT ERROR:", err);
        setError("Unable to load projects or team details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [isAdmin]);

  const refreshProjects = async () => {
    const projectRes = await API.get("/projects");
    const projectList = projectRes.data || [];
    setProjects(projectList);
  };

  const refreshMembers = async (projectId) => {
    const res = await API.get(`/projects/${projectId}/members`);
    setMembersByProject((current) => ({
      ...current,
      [projectId]: res.data || [],
    }));
  };

  const createProject = async (event) => {
    event.preventDefault();

    try {
      setError("");
      await API.post("/projects", form);
      setForm({ title: "", description: "" });
      await refreshProjects();
    } catch (err) {
      console.error("CREATE PROJECT ERROR:", err);
      setError(err.response?.data?.message || "Only admins can create projects.");
    }
  };

  const addMember = async (event) => {
    event.preventDefault();

    try {
      setError("");
      await API.post(`/projects/${teamForm.projectId}/members`, {
        user_id: Number(teamForm.userId),
      });
      await refreshMembers(teamForm.projectId);
      setTeamForm({ projectId: teamForm.projectId, userId: "" });
    } catch (err) {
      console.error("ADD MEMBER ERROR:", err);
      setError(err.response?.data?.message || "Unable to add member to project.");
    }
  };

  const removeMember = async (projectId, userId) => {
    try {
      setError("");
      await API.delete(`/projects/${projectId}/members/${userId}`);
      await refreshMembers(projectId);
    } catch (err) {
      console.error("REMOVE MEMBER ERROR:", err);
      setError("Unable to remove member from project.");
    }
  };

  return (
    <div style={styles.page}>
      <Sidebar />

      <main style={styles.main}>
        <section style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Project Management</p>
            <h1 style={styles.title}>Projects & Team</h1>
            <p style={styles.subtitle}>Create projects and manage the members attached to each project.</p>
          </div>
        </section>

        {error && <div style={styles.error}>{error}</div>}

        <section style={styles.grid}>
          <div style={styles.sideStack}>
            {isAdmin && (
              <form onSubmit={createProject} style={styles.formPanel}>
                <h2 style={styles.panelTitle}>Create Project</h2>

                <label style={styles.label}>
                  Project title
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    style={styles.input}
                    placeholder="Website launch"
                    required
                  />
                </label>

                <label style={styles.label}>
                  Description
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    style={styles.textarea}
                    placeholder="Short project summary"
                  />
                </label>

                <button type="submit" style={styles.primaryButton}>Add Project</button>
              </form>
            )}

            {isAdmin && (
              <form onSubmit={addMember} style={styles.formPanel}>
                <h2 style={styles.panelTitle}>Add Team Member</h2>

                <label style={styles.label}>
                  Project
                  <select
                    value={teamForm.projectId}
                    onChange={(e) => setTeamForm({ ...teamForm, projectId: e.target.value })}
                    style={styles.input}
                    required
                  >
                    <option value="">Select project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>{project.title}</option>
                    ))}
                  </select>
                </label>

                <label style={styles.label}>
                  Member
                  <select
                    value={teamForm.userId}
                    onChange={(e) => setTeamForm({ ...teamForm, userId: e.target.value })}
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

                <button type="submit" style={styles.primaryButton}>Assign Member</button>
              </form>
            )}
          </div>

          <div style={styles.listPanel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.panelTitle}>All Projects</h2>
              <span style={styles.count}>{projects.length} projects</span>
            </div>

            {loading ? (
              <p style={styles.emptyText}>Loading projects...</p>
            ) : projects.length === 0 ? (
              <p style={styles.emptyText}>No projects found.</p>
            ) : (
              <div style={styles.projectGrid}>
                {projects.map((project) => {
                  const members = membersByProject[project.id] || [];

                  return (
                    <article key={project.id} style={styles.projectCard}>
                      <div>
                        <span style={styles.projectId}>Project #{project.id}</span>
                        <h3 style={styles.cardTitle}>{project.title}</h3>
                        <p style={styles.cardText}>{project.description || "No description added."}</p>
                      </div>

                      <div style={styles.memberBlock}>
                        <h4 style={styles.memberTitle}>Team Members</h4>
                        {members.length === 0 ? (
                          <p style={styles.emptyText}>No members assigned.</p>
                        ) : (
                          <div style={styles.memberList}>
                            {members.map((member) => (
                              <span key={member.id} style={styles.memberChip}>
                                {member.name}
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => removeMember(project.id, member.id)}
                                    style={styles.removeButton}
                                  >
                                    x
                                  </button>
                                )}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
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
  sideStack: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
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
  },
  textarea: {
    width: "100%",
    minHeight: "96px",
    boxSizing: "border-box",
    marginTop: "8px",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    outline: "none",
    resize: "vertical",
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
  projectGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "14px",
  },
  projectCard: {
    minHeight: "180px",
    border: "1px solid #eef2f7",
    borderRadius: "8px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "18px",
  },
  projectId: {
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: 800,
  },
  cardTitle: {
    margin: "8px 0",
    fontSize: "17px",
  },
  cardText: {
    margin: 0,
    color: "#6b7280",
    fontSize: "14px",
    lineHeight: 1.5,
  },
  memberBlock: {
    borderTop: "1px solid #eef2f7",
    paddingTop: "12px",
  },
  memberTitle: {
    margin: "0 0 8px",
    fontSize: "13px",
    color: "#374151",
  },
  memberList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  memberChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "#eff6ff",
    color: "#1d4ed8",
    borderRadius: "999px",
    padding: "6px 10px",
    fontSize: "12px",
    fontWeight: 800,
  },
  removeButton: {
    border: "none",
    background: "transparent",
    color: "#1d4ed8",
    cursor: "pointer",
    fontWeight: 900,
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
    fontSize: "13px",
  },
};
