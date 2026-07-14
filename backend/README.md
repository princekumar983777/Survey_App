# Survey Platform — Backend

Node.js + Express + MongoDB (Mongoose) REST API for the Survey Research Platform.

## Stack

- Express.js
- MongoDB / Mongoose
- JWT authentication (`jsonwebtoken`)
- `bcryptjs` password hashing
- `helmet`, `cors`
- `express-validator`
- `morgan` request logging

## Getting started

```bash
cd backend
cp .env.example .env   # then edit values
npm install
npm run dev             # nodemon, auto-restart
# or
npm start                # plain node
```

Seed the database with a demo admin, demo user, and one sample published survey (with a location field):

```bash
npm run seed
```

Seeded accounts:

| Role  | Email                          | Password   |
|-------|---------------------------------|------------|
| Admin | admin@surveyplatform.com       | Admin123!  |
| User  | user@surveyplatform.com        | User123!   |

## Environment variables

See `.env.example`:

- `PORT` — API port (default 5000)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign JWTs (use a long random string in production)
- `JWT_EXPIRES_IN` — token lifetime, e.g. `7d`
- `CLIENT_ORIGIN` — comma-separated list of allowed CORS origins

## Folder structure

```
src/
  config/        # DB connection
  controllers/   # Route handlers / business logic
  middleware/    # auth, validation, error handling
  models/        # Mongoose schemas: User, Survey, SurveyResponse
  routes/        # Express routers
  validators/    # express-validator rule sets
  utils/         # asyncHandler, ApiError, generateToken
  app.js         # Express app (middleware + routes)
  server.js      # Entry point (connects DB, starts server)
scripts/
  seed.js        # Demo data seeder
```

## API overview

### Auth
| Method | Endpoint             | Access        |
|--------|-----------------------|---------------|
| POST   | /api/auth/register     | Public        |
| POST   | /api/auth/login         | Public        |
| GET    | /api/auth/me            | Authenticated |

### Surveys
| Method | Endpoint                    | Access                         |
|--------|-------------------------------|---------------------------------|
| GET    | /api/surveys                  | Public (filtered by role/visibility) |
| GET    | /api/surveys/:id               | Public/Authenticated (respects settings) |
| POST   | /api/surveys                   | Admin |
| PUT    | /api/surveys/:id                | Admin (owner) |
| DELETE | /api/surveys/:id                | Admin (owner) |
| PATCH  | /api/surveys/:id/status          | Admin (owner) |
| GET    | /api/surveys/:id/stats           | Admin (owner) |

### Responses
| Method | Endpoint                     | Access |
|--------|--------------------------------|--------|
| POST   | /api/responses                  | Public/Authenticated (per survey settings) |
| GET    | /api/responses                   | Authenticated (own responses, or owned-survey responses for admins) |
| GET    | /api/responses/:surveyId          | Admin (owner) |

All list/detail responses are wrapped as `{ success, data }`; errors are `{ success: false, message, details? }`.

## Design notes

- Roles are enforced server-side (`requireRole('admin')`); the frontend UI is just a convenience layer.
- Survey visibility, login requirements, active windows (`startDate`/`endDate`), and "allow multiple responses" are all enforced in `responseController.js` — never trust the client.
- Field definitions carry stable `id`s (UUIDs) so that responses can reference `fieldId` even if labels change later.
- The schema is intentionally forward-compatible: extending `fieldSchema` with e.g. `conditional`, `translations`, or `fileUpload` config, or extending `answerSchema.value` for file references, will not require breaking migrations.

## Docker

```bash
docker build -t survey-platform-backend .
docker run -p 5000:5000 --env-file .env survey-platform-backend
```
