-- ============================================================
-- RBAC System — PostgreSQL Schema
-- ============================================================
-- WHAT CHANGED FROM MYSQL:
--  1. No "USE database" — connect to DB via psql -d rbac_system
--  2. AUTO_INCREMENT  → SERIAL  (or GENERATED ALWAYS AS IDENTITY)
--  3. ENUM type works but must be declared differently
--  4. BOOLEAN works the same way
--  5. JSON works the same way
--  6. ON UPDATE CURRENT_TIMESTAMP → use a trigger instead
--  7. Backticks (`) for names → double quotes (") or just no quotes
-- ============================================================

-- Create database (run this separately as superuser if needed)
-- CREATE DATABASE rbac_system;
-- \c rbac_system

-- ============================================================
-- TABLE: roles
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id          SERIAL PRIMARY KEY,                          -- SERIAL replaces AUTO_INCREMENT
  name        VARCHAR(20) NOT NULL UNIQUE
              CHECK (name IN ('admin','manager','instructor','student')),  -- CHECK replaces ENUM
  description VARCHAR(255),
  permissions JSONB,                                       -- JSONB is faster than JSON in PostgreSQL
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id                   SERIAL PRIMARY KEY,
  name                 VARCHAR(100) NOT NULL,
  email                VARCHAR(150) NOT NULL UNIQUE,
  password             VARCHAR(255) NOT NULL,
  role_id              INT NOT NULL REFERENCES roles(id),  -- shorter FK syntax
  is_active            BOOLEAN DEFAULT TRUE,
  last_login           TIMESTAMP NULL,
  reset_token          VARCHAR(255) NULL,
  reset_token_expires  TIMESTAMP NULL,
  created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PostgreSQL does NOT have ON UPDATE CURRENT_TIMESTAMP.
-- Use a trigger function instead:
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE: sessions
-- ============================================================
CREATE TABLE IF NOT EXISTS sessions (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL,
  ip_address  VARCHAR(45),
  user_agent  TEXT,
  expires_at  TIMESTAMP NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: login_history
-- ============================================================
CREATE TABLE IF NOT EXISTS login_history (
  id             SERIAL PRIMARY KEY,
  user_id        INT NULL REFERENCES users(id) ON DELETE SET NULL,
  email          VARCHAR(150),
  status         VARCHAR(10) NOT NULL CHECK (status IN ('success','failed')),
  ip_address     VARCHAR(45),
  user_agent     TEXT,
  failure_reason VARCHAR(255) NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- SEED: Roles
-- INSERT ... ON CONFLICT DO NOTHING replaces INSERT IGNORE
-- ============================================================
INSERT INTO roles (name, description, permissions) VALUES
  ('admin',      'Full system access',              '["all"]'),
  ('manager',    'Dashboard and user management',   '["dashboard","users"]'),
  ('instructor', 'View and manage student records', '["students","profile"]'),
  ('student',    'Personal profile access only',    '["profile"]')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- SEED: Default admin user
-- Password: Admin@123 (bcrypt hash)
-- ============================================================
INSERT INTO users (name, email, password, role_id) VALUES (
  'Super Admin',
  'admin@rbac.com',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  (SELECT id FROM roles WHERE name = 'admin')
) ON CONFLICT (email) DO NOTHING;