-- Phase 8 Hotfix Migration 0009: Explicit service_role grants
-- Ensures server-only routes (/api/enquiries, audit_logs, bootstrap-owner) can access tables via service_role.

GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
