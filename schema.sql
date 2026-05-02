-- =================================================================
--   DataLens — Microsoft SQL Server Schema
--   3 actor roles: admin / manager / analyst
--   Default password for all seeded users : "password"
-- =================================================================

-- Drop existing tables (in dependency order) — safe to re-run
IF OBJECT_ID('activity_logs','U') IS NOT NULL DROP TABLE activity_logs;
IF OBJECT_ID('kpis','U')          IS NOT NULL DROP TABLE kpis;
IF OBJECT_ID('reports','U')       IS NOT NULL DROP TABLE reports;
IF OBJECT_ID('users','U')         IS NOT NULL DROP TABLE users;
GO

-- ─── Table: users ────────────────────────────────────────────────
CREATE TABLE users (
  id               UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  name             NVARCHAR(100)    NOT NULL,
  email            NVARCHAR(150)    NOT NULL,
  password_hash    NVARCHAR(MAX)    NOT NULL,
  role             NVARCHAR(50)     NOT NULL DEFAULT 'analyst',
  avatar           NVARCHAR(10)     NULL,
  created_at       DATETIME2        NOT NULL DEFAULT GETDATE(),
  last_login       DATETIME2        NULL,
  CONSTRAINT UQ_users_email UNIQUE (email),
  CONSTRAINT CK_users_role  CHECK (role IN ('admin','manager','analyst'))
);
GO

-- ─── Table: reports ──────────────────────────────────────────────
CREATE TABLE reports (
  id                UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  name              NVARCHAR(200)    NOT NULL,
  type              NVARCHAR(50)     NULL,
  powerbi_report_id NVARCHAR(100)    NULL,
  owner_id          UNIQUEIDENTIFIER NULL,
  visible_to_role   NVARCHAR(50)     NULL,   -- 'admin' / 'manager' / 'analyst' / NULL = all
  created_at        DATETIME2        NOT NULL DEFAULT GETDATE(),
  updated_at        DATETIME2        NOT NULL DEFAULT GETDATE(),
  CONSTRAINT FK_reports_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);
GO

-- ─── Table: kpis ─────────────────────────────────────────────────
CREATE TABLE kpis (
  id           UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  analyst_id   UNIQUEIDENTIFIER NOT NULL,
  label        NVARCHAR(100)    NOT NULL,
  value        NVARCHAR(50)     NULL,
  delta        NVARCHAR(20)     NULL,
  is_positive  BIT              NOT NULL DEFAULT 1,
  refreshed_at DATETIME2        NOT NULL DEFAULT GETDATE(),
  CONSTRAINT FK_kpis_analyst FOREIGN KEY (analyst_id) REFERENCES users(id) ON DELETE CASCADE
);
GO

-- ─── Table: activity_logs ────────────────────────────────────────
CREATE TABLE activity_logs (
  id         UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  user_id    UNIQUEIDENTIFIER NULL,
  action     NVARCHAR(200)    NULL,
  report_id  UNIQUEIDENTIFIER NULL,
  created_at DATETIME2        NOT NULL DEFAULT GETDATE(),
  CONSTRAINT FK_activity_user   FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE SET NULL,
  CONSTRAINT FK_activity_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE SET NULL
);
GO

-- ─── Indexes ─────────────────────────────────────────────────────
CREATE INDEX IDX_reports_owner    ON reports(owner_id);
CREATE INDEX IDX_kpis_analyst     ON kpis(analyst_id);
CREATE INDEX IDX_activity_user    ON activity_logs(user_id);
CREATE INDEX IDX_activity_created ON activity_logs(created_at DESC);
GO

-- =================================================================
--   SEED DATA
--   All users have password = "password"
--   bcrypt hash generated with bcryptjs (cost 10)
-- =================================================================

-- Admin
INSERT INTO users (name, email, password_hash, role, avatar)
VALUES (N'System Admin', N'admin@datalens.tn',
        N'$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        N'admin', N'SA');

-- Manager
INSERT INTO users (name, email, password_hash, role, avatar)
VALUES (N'Service Manager', N'manager@datalens.tn',
        N'$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        N'manager', N'SM');

-- Analyst
INSERT INTO users (name, email, password_hash, role, avatar)
VALUES (N'Data Analyst', N'analyst@datalens.tn',
        N'$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        N'analyst', N'DA');
GO

-- ─── Seed: reports ────────────────────────────────────────────────
INSERT INTO reports (name, type, powerbi_report_id, visible_to_role)
VALUES
  -- Admin reports
  (N'Authentication Overview',     N'Auth',       N'PBI-REPORT-AUTH-001',     N'admin'),
  (N'Security Incidents',          N'Security',   N'PBI-REPORT-SEC-001',      N'admin'),
  (N'System Performance',          N'Perf',       N'PBI-REPORT-PERF-001',     N'admin'),
  (N'User Sessions Analytics',     N'UX',         N'PBI-REPORT-UX-001',       N'admin'),
  -- Manager reports
  (N'Account Management Overview', N'Accounts',   N'PBI-REPORT-ACC-001',      N'manager'),
  (N'Threshold Configuration',     N'Thresholds', N'PBI-REPORT-THR-001',      N'manager'),
  (N'Alerts Dashboard',            N'Alerts',     N'PBI-REPORT-ALR-001',      N'manager'),
  -- Analyst reports
  (N'SOS Demand Trends',           N'Demand',     N'PBI-REPORT-SOS-001',      N'analyst'),
  (N'Refund Analysis',             N'Refund',     N'PBI-REPORT-RFD-001',      N'analyst'),
  (N'Top Clients Report',          N'Clients',    N'PBI-REPORT-CLI-001',      N'analyst'),
  (N'ML Demand Prediction (D+1)',  N'ML',         N'PBI-REPORT-ML-001',       N'analyst'),
  (N'Regional Activity Map',       N'Geography',  N'PBI-REPORT-GEO-001',      N'analyst');
GO

PRINT '✅ Schema created and seeded successfully.';
PRINT '   Test accounts (password = "password") :';
PRINT '     - admin@datalens.tn    (role: admin)';
PRINT '     - manager@datalens.tn  (role: manager)';
PRINT '     - analyst@datalens.tn  (role: analyst)';
GO
