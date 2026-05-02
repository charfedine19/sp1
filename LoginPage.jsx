import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      setError(e.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.left}>
        <div style={styles.brandMark}>
          <BarIcon />
        </div>
        <h1 style={styles.tagline}>Turn data<br />into decisions.</h1>
        <p style={styles.sub}>Your unified analytics workspace.<br />Powered by real-time insights.</p>
        <div style={styles.statsRow}>
          {[["12M+", "rows processed"], ["99.9%", "uptime"], ["4 ms", "avg. query"]].map(([val, label]) => (
            <div key={label} style={styles.stat}>
              <span style={styles.statVal}>{val}</span>
              <span style={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.logoRow}>
            <div style={styles.logoBox}><BarIcon size={18} /></div>
            <span style={styles.logoName}>DataLens</span>
          </div>

          <h2 style={styles.heading}>Sign in</h2>
          <p style={styles.hint}>Use your analyst credentials to continue.</p>

          {error && <div style={styles.error}>{error}</div>}

          <label style={styles.label}>Email address</label>
          <input
            style={styles.input}
            type="email"
            placeholder="analyst@company.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
          />

          <label style={styles.label}>Password</label>
          <div style={{ position: "relative" }}>
            <input
              style={{ ...styles.input, paddingRight: 40 }}
              type={showPass ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
            <button
              onClick={() => setShowPass(v => !v)}
              style={styles.eyeBtn}
              title={showPass ? "Hide" : "Show"}
            >
              {showPass ? "🙈" : "👁"}
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
            <button style={styles.forgotBtn}>Forgot password?</button>
          </div>

          <button
            style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <Spinner /> : "Sign in →"}
          </button>

          <div style={styles.divider}><span style={styles.dividerText}>or</span></div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {["Google SSO", "Microsoft SSO"].map(provider => (
              <button key={provider} style={styles.ssoBtn}>{provider}</button>
            ))}
          </div>

          <p style={styles.footer}>
            No account? <button style={styles.requestBtn}>Request access</button>
          </p>
        </div>
      </div>
    </div>
  );
}

function BarIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <rect x="2" y="10" width="3" height="6" rx="1" fill="#F2C94C" />
      <rect x="7" y="6" width="3" height="10" rx="1" fill="#F2C94C" />
      <rect x="12" y="2" width="3" height="14" rx="1" fill="#F2C94C" />
    </svg>
  );
}

function Spinner() {
  return (
    <span style={{ display: "inline-block", width: 16, height: 16, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </span>
  );
}

const styles = {
  root: { display: "flex", minHeight: "100vh", background: "#0b0e14", fontFamily: "'DM Sans', sans-serif" },
  left: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "4rem 3rem", background: "#0f1117", borderRight: "1px solid #1e2230" },
  brandMark: { width: 48, height: 48, background: "#1a1f2e", border: "1px solid #2a3045", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 40 },
  tagline: { fontSize: 42, fontWeight: 700, color: "#ffffff", lineHeight: 1.15, margin: "0 0 16px", letterSpacing: "-0.5px" },
  sub: { fontSize: 15, color: "#6b7394", lineHeight: 1.7, margin: "0 0 48px" },
  statsRow: { display: "flex", gap: 32 },
  stat: { display: "flex", flexDirection: "column", gap: 4 },
  statVal: { fontSize: 22, fontWeight: 700, color: "#F2C94C" },
  statLabel: { fontSize: 12, color: "#4b5270" },
  right: { width: 460, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" },
  card: { width: "100%", background: "#13161f", border: "1px solid #1e2230", borderRadius: 20, padding: "2.25rem 2rem" },
  logoRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 28 },
  logoBox: { width: 34, height: 34, background: "#1a1f2e", border: "1px solid #2a3045", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" },
  logoName: { fontSize: 15, fontWeight: 600, color: "#fff", letterSpacing: 0.3 },
  heading: { fontSize: 22, fontWeight: 700, color: "#fff", margin: "0 0 6px" },
  hint: { fontSize: 13, color: "#6b7394", margin: "0 0 24px" },
  error: { background: "#2a1515", border: "1px solid #4a2020", color: "#f87171", fontSize: 13, padding: "10px 14px", borderRadius: 8, marginBottom: 16 },
  label: { display: "block", fontSize: 12, color: "#6b7394", marginBottom: 6, letterSpacing: 0.3 },
  input: { width: "100%", background: "#0f1117", border: "1px solid #1e2230", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, marginBottom: 16, outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  eyeBtn: { position: "absolute", right: 12, top: "50%", transform: "translateY(-70%)", background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "#6b7394" },
  forgotBtn: { background: "none", border: "none", color: "#F2C94C", fontSize: 12, cursor: "pointer", fontFamily: "inherit" },
  submitBtn: { width: "100%", background: "#F2C94C", color: "#0b0e14", border: "none", borderRadius: 10, padding: "11px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: 0.3, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit" },
  divider: { position: "relative", textAlign: "center", margin: "20px 0", borderTop: "1px solid #1e2230" },
  dividerText: { position: "relative", top: -10, background: "#13161f", padding: "0 12px", fontSize: 12, color: "#4b5270" },
  ssoBtn: { background: "#0f1117", border: "1px solid #1e2230", borderRadius: 10, padding: "9px", fontSize: 13, color: "#9aa3bf", cursor: "pointer", fontFamily: "inherit" },
  footer: { textAlign: "center", fontSize: 13, color: "#4b5270", margin: "20px 0 0" },
  requestBtn: { background: "none", border: "none", color: "#F2C94C", fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
};
