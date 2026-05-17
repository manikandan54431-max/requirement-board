-- ============================================================
--  Requirement Engineering Board — Database Schema
--  Run this in pgAdmin Query Tool or psql terminal
-- ============================================================

-- Step 1: Create the requirements table
CREATE TABLE IF NOT EXISTS requirements (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  description  TEXT,
  status       VARCHAR(50)  DEFAULT 'Elicitation',
  created_by   VARCHAR(100),
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ─── Status values (for reference) ───────────────────────────────────────────
-- 'Elicitation'  → Requirement gathering phase
-- 'Analysis'     → Under review / analysis
-- 'Specification'→ Being documented
-- 'Validation'   → Testing / sign-off
-- 'Approved'     → Fully approved

-- ============================================================
--  Step 2: Sample INSERT statements (dummy data)
-- ============================================================

INSERT INTO requirements (title, description, status, created_by)
VALUES (
  'User Authentication Module',
  'The system must allow users to register, log in, and log out securely. Passwords must be hashed using bcrypt. Sessions should expire after 30 minutes of inactivity.',
  'Analysis',
  'Priya Ramesh'
);

INSERT INTO requirements (title, description, status, created_by)
VALUES (
  'Dashboard Analytics Widget',
  'A real-time analytics panel on the main dashboard showing total users, active sessions, and revenue metrics. Data should auto-refresh every 60 seconds without a full page reload.',
  'Elicitation',
  'Karthik Selvan'
);

-- ============================================================
--  Verify data was inserted
-- ============================================================
SELECT * FROM requirements ORDER BY created_at DESC;
