# Stage 0: foundation (roles, organisations, notifications)

What this adds (all NEW files, plus three tiny edits):
- Database: organisations, user_roles, notifications (supabase/migrations/2026-12-stage0-foundation.sql). Additive only.
- Server: rbacRules.ts (pure rules), rbac.ts (route guards + audit helper), routes/staff.ts, routes/notifications.ts.
- Website: pages/staff/* (Staff area, Roles and organisations, Notifications) in English, Bengali and Hindi.

Edits to existing files: server/src/app.ts, client/src/App.tsx, client/src/components/Layout.tsx.

Rules this stage follows:
- Your existing admin (profiles.role = 'admin') stays Super Admin. Nothing about it changes.
- Roles can only be given to ADULT accounts.
- Organisation roles must name an organisation; coordinator roles must not.
- Every role or organisation change is written to admin_audit.
- Permission checks happen on the server every time. The website only hides buttons.

Status: tests for the pure permission rules pass in a sandbox. The server routes and website pages have NOT been compiled or run yet.
You must run `npm run typecheck`, `npm test` and `npm run build`, and try the screens on STAGING.
