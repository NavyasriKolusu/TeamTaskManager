import { useState } from "react";
import API from "../services/api";

export default function Login() {
  const [data, setData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const res = await API.post("/auth/login", data);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user?.role || "member");
      localStorage.setItem("userId", res.data.user?.id || "");
      window.location.href = "/dashboard";
    } catch {
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.leftPanel}>
        <p style={styles.eyebrow}>Team Task Manager</p>
        <h1 style={styles.title}>Plan projects, assign work, and track progress.</h1>
        <p style={styles.subtitle}>
          Admins can manage projects and tasks while members stay focused on assigned work.
        </p>

        <div style={styles.featureGrid}>
          <div style={styles.featureBox}>Role based access</div>
          <div style={styles.featureBox}>Project tracking</div>
          <div style={styles.featureBox}>Task status</div>
          <div style={styles.featureBox}>Overdue alerts</div>
        </div>
      </section>

      <section style={styles.formPanel}>
        <form onSubmit={handleLogin} style={styles.form}>
          <div>
            <h2 style={styles.formTitle}>Sign in</h2>
            <p style={styles.formSubtitle}>Use your admin or member account.</p>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <label style={styles.label}>
            Email
            <input
              type="email"
              placeholder="navya@gmail.com"
              value={data.email}
              style={styles.input}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              required
            />
          </label>

          <label style={styles.label}>
            Password
            <input
              type="password"
              placeholder="Enter password"
              value={data.password}
              style={styles.input}
              onChange={(e) => setData({ ...data, password: e.target.value })}
              required
            />
          </label>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "1.1fr 0.9fr",
    background: "#0f172a",
    color: "#ffffff",
  },
  leftPanel: {
    padding: "64px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    background: "linear-gradient(135deg, #111827 0%, #1e3a8a 100%)",
  },
  eyebrow: {
    margin: "0 0 14px",
    color: "#93c5fd",
    fontSize: "13px",
    fontWeight: 800,
    textTransform: "uppercase",
  },
  title: {
    maxWidth: "680px",
    margin: 0,
    fontSize: "48px",
    lineHeight: 1.05,
  },
  subtitle: {
    maxWidth: "560px",
    margin: "20px 0 0",
    color: "#cbd5e1",
    fontSize: "17px",
    lineHeight: 1.6,
  },
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(160px, 1fr))",
    gap: "12px",
    maxWidth: "520px",
    marginTop: "34px",
  },
  featureBox: {
    border: "1px solid rgba(255, 255, 255, 0.16)",
    borderRadius: "8px",
    padding: "14px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#e5e7eb",
    fontWeight: 700,
  },
  formPanel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px",
    background: "#f5f7fb",
  },
  form: {
    width: "100%",
    maxWidth: "390px",
    padding: "30px",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#111827",
    boxShadow: "0 20px 50px rgba(15, 23, 42, 0.18)",
  },
  formTitle: {
    margin: 0,
    fontSize: "28px",
  },
  formSubtitle: {
    margin: "8px 0 24px",
    color: "#6b7280",
  },
  label: {
    display: "block",
    marginBottom: "14px",
    color: "#374151",
    fontSize: "14px",
    fontWeight: 800,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    marginTop: "8px",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#111827",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 800,
  },
  error: {
    marginBottom: "14px",
    padding: "10px 12px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#991b1b",
    fontSize: "14px",
  },
};
