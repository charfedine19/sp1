const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const { query } = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────
// Permissive CORS in dev (Vite proxy is the primary mechanism anyway).
// In production set FRONTEND_URL in .env to lock this down.
app.use(cors({
  origin: process.env.FRONTEND_URL || true,   // `true` = reflect request origin
  credentials: true,
}));
app.use(express.json());

// ─── Auth Middleware ──────────────────────────────────────────────
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token manquant" });
  }
  try {
    const token = authHeader.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    next();
  } catch {
    res.status(401).json({ error: "Token invalide ou expiré" });
  }
};

// ─── Health check ─────────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ status: "ok", ts: new Date().toISOString() }));

// ─── POST /api/auth/login ─────────────────────────────────────────
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email et mot de passe requis" });
  }

  try {
    const result = await query(
      "SELECT id, name, email, password_hash, role, avatar FROM users WHERE email = @email",
      { email }
    );
    const user = result.recordset[0];
    if (!user) return res.status(401).json({ error: "Identifiants invalides" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok)  return res.status(401).json({ error: "Identifiants invalides" });

    // Update last_login + log activity (best-effort, ignore errors)
    try {
      await query("UPDATE users SET last_login = GETDATE() WHERE id = @id", { id: user.id });
      await query(
        "INSERT INTO activity_logs (user_id, action) VALUES (@userId, @action)",
        { userId: user.id, action: "LOGIN" }
      );
    } catch (e) { console.warn("post-login bookkeeping failed:", e.message); }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ─── POST /api/auth/logout ────────────────────────────────────────
// Stateless JWT → server just records the activity; client clears its token.
app.post("/api/auth/logout", authenticate, async (req, res) => {
  try {
    await query(
      "INSERT INTO activity_logs (user_id, action) VALUES (@userId, @action)",
      { userId: req.user.id, action: "LOGOUT" }
    );
  } catch (e) { /* ignore */ }
  res.json({ success: true });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────
app.get("/api/auth/me", authenticate, async (req, res) => {
  try {
    const result = await query(
      "SELECT id, name, email, role, avatar, last_login FROM users WHERE id = @id",
      { id: req.user.id }
    );
    const user = result.recordset[0];
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ─── GET /api/reports ─────────────────────────────────────────────
app.get("/api/reports", authenticate, async (_req, res) => {
  try {
    const result = await query(
      `SELECT r.id, r.name, r.type, r.powerbi_report_id, r.created_at, r.updated_at,
              u.name AS owner_name
       FROM reports r
       LEFT JOIN users u ON u.id = r.owner_id
       ORDER BY r.updated_at DESC`
    );
    res.json({ reports: result.recordset });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ─── GET /api/kpis ────────────────────────────────────────────────
app.get("/api/kpis", authenticate, async (req, res) => {
  try {
    const result = await query(
      "SELECT id, label, value, delta, is_positive, refreshed_at FROM kpis WHERE analyst_id = @id ORDER BY refreshed_at DESC",
      { id: req.user.id }
    );
    res.json({ kpis: result.recordset });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ─── GET /api/activity ────────────────────────────────────────────
app.get("/api/activity", authenticate, async (_req, res) => {
  try {
    const result = await query(
      `SELECT TOP 20 a.id, a.action, a.created_at, u.name AS user_name, r.name AS report_name
       FROM activity_logs a
       LEFT JOIN users   u ON u.id = a.user_id
       LEFT JOIN reports r ON r.id = a.report_id
       ORDER BY a.created_at DESC`
    );
    res.json({ activity: result.recordset });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// ─── POST /api/powerbi/token ──────────────────────────────────────
// Stub: in production exchange Azure AD client credentials for an embed token.
// Required env vars: PBI_TENANT_ID, PBI_CLIENT_ID, PBI_CLIENT_SECRET, PBI_WORKSPACE_ID
app.post("/api/powerbi/token", authenticate, async (req, res) => {
  const { reportId } = req.body;
  if (!reportId) return res.status(400).json({ error: "reportId required" });

  // TODO: real implementation with msal-node + powerbi REST API
  res.json({
    embedUrl:    `https://app.powerbi.com/reportEmbed?reportId=${reportId}`,
    accessToken: "PLACEHOLDER_EMBED_TOKEN",
    expiry:      new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
});

// ─── 404 fallback ─────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Not found: ${req.method} ${req.url}` }));

app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});
