# Survey Research Platform (MVP)

A full-stack survey platform with dynamic form building, role-based access,
and a browser-geolocation "Location" field type — split into two independent
projects.

```
survey-platform/
  backend/    Node.js + Express + MongoDB (Mongoose) REST API
  frontend/   React 19 + Vite + Tailwind CSS client
```

## Quick start

**1. Backend**

```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET as needed
npm install
npm run seed               # creates demo admin/user + 1 sample survey
npm run dev                 # http://localhost:5000
```

**2. Frontend**

```bash
cd frontend
cp .env.example .env       # point at the backend above
npm install
npm run dev                 # http://localhost:5173
```

**3. Log in**

| Role  | Email                     | Password  |
|-------|----------------------------|-----------|
| Admin | admin@surveyplatform.com  | Admin123! |
| User  | user@surveyplatform.com   | User123!  |

The seeded survey ("Community Water Access Survey") is public and includes
a Location field — try filling it out at `/surveys/<id>/fill` (the id is
printed by the seed script), or find it from the Surveys list.

## What's implemented

- JWT auth (register/login/logout/me), bcrypt password hashing, role-based
  access control (admin vs user) enforced server-side.
- Admin: create/edit/delete/publish surveys, dynamic field builder (12 field
  types incl. Location), per-survey settings (login required, allow multiple
  responses, active window, thank-you message), response viewing.
- User: browse available surveys, fill dynamic forms with client + server
  validation, view own submission history.
- Public survey links: surveys with `loginRequired: false` can be filled by
  anonymous visitors; `submittedBy` is `null` for those responses.
- Location field: browser Geolocation API only (no Maps SDK), captures
  lat/lng/accuracy/timestamp, "Capture Again", and permission-denied handling.
- Security: Helmet, CORS allowlist, express-validator on every mutating
  route, centralized error handling, no secrets in code (all via `.env`).
- Both projects ship a `Dockerfile`; backend ships a `seed.js` script.

## Architecture notes for future features

The task calls out several future directions — offline collection, file
uploads, conditional logic, multilingual surveys, analytics — and the schema
was shaped to accommodate them without breaking changes:

- Every field carries a stable UUID `id`, independent of its label/order, so
  responses always resolve correctly even as a survey evolves.
- `SurveyResponse.answers[].value` is `Mixed`, already storing structured
  objects (as the Location field does), which is exactly what a `file`
  reference or a `{locale: value}` map would need.
- The frontend's fill form is plain controlled React state (not tied to a
  particular persistence layer), so swapping the final submit call for an
  offline queue is a localized change, not a rewrite.

See each project's own README for details, environment variables, and API
reference.


first version : 10d80ad
