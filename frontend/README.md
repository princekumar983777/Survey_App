# Survey Platform — Frontend

React 19 + Vite + Tailwind CSS client for the Survey Research Platform.

## Stack

- React 19, React Router 6
- Tailwind CSS (custom "field survey" design tokens — see `tailwind.config.js`)
- Axios for API calls
- React Hook Form for auth forms
- TanStack Query for server-state (surveys, responses)
- React Context for authentication state
- react-hot-toast for notifications

## Getting started

```bash
cd frontend
cp .env.example .env    # point VITE_API_URL at your backend
npm install
npm run dev              # http://localhost:5173
```

Make sure the backend is running (see `../backend/README.md`) and seeded:

```bash
cd ../backend && npm run seed
```

Then log in with:
- Admin: `admin@surveyplatform.com` / `Admin123!`
- User: `user@surveyplatform.com` / `User123!`

## Folder structure

```
src/
  components/
    fields/      # FieldRenderer (dynamic form fields incl. Location), FieldEditor
    layout/      # Sidebar, Topbar
    ui/          # Button, Card, Input, Badge, Spinner, EmptyState, ConfirmDialog
  context/       # AuthContext (JWT session state)
  hooks/         # useAuth
  layouts/       # AuthLayout, DashboardLayout
  pages/         # Login, Register, Dashboard, SurveyList, SurveyBuilder, SurveyFill, Responses, Profile
  services/      # api.js (axios instance) + authService/surveyService/responseService
  utils/         # fieldTypes.js (field-type metadata)
  routes/        # ProtectedRoute
```

## Key flows

- **Auth**: JWT is stored in `localStorage` and attached via an axios interceptor. `AuthContext` fetches `/api/auth/me` on load to restore sessions.
- **Survey Builder** (`/surveys/new`, `/surveys/:id/edit`, admin-only): add/reorder/remove fields of any supported type, configure options for choice fields, set visibility/response settings, save as draft or publish.
- **Survey Fill** (`/surveys/:id/fill`): public route — works for anonymous or authenticated visitors depending on the survey's `loginRequired` setting. Required-field validation runs client-side before submit; the backend re-validates regardless.
- **Location field**: uses only `navigator.geolocation.getCurrentPosition()` — no external maps SDK. Shows latitude/longitude/accuracy after capture, with a "Capture Again" option, and a clear message if permission is denied.

## Design notes

The visual direction ("Fieldnote") leans into the subject matter — cartography and field research — rather than a generic dashboard look: ink-navy + signal-teal palette, Space Grotesk for headings, IBM Plex Mono for coordinates/data, and a faint grid-paper background texture. See `tailwind.config.js` for the full token set.

## Extending

The codebase is intentionally set up so the following can be added without restructuring:
- **File uploads**: add a `file` field type to `utils/fieldTypes.js` + `FieldRenderer`, and a matching type on the backend's `fieldSchema`.
- **Conditional logic**: extend the field object with a `showIf` rule and branch in `FieldRenderer`'s parent (`SurveyFill`).
- **Multilingual surveys**: fields already carry a stable `id`; add a `translations` map keyed by locale.
- **Offline collection**: the fill form is fully controlled local state — swapping the final `responseService.submit` call for an IndexedDB queue + background sync is a localized change.
- **Analytics**: `SurveyResponse.answers` is structured and queryable per `fieldId`, ready for aggregation endpoints.
