# Get Solid Set (GSS)

## Stack
TypeScript, Express, PostgreSQL, React, Tailwind CSS, Jest
Frontend deployed on Vercel; services and database on Render

## Project Structure
- `services/auth-service/` - JWT authentication, refresh tokens, password reset
- `services/food-service/` - food CRUD, custom foods
- `services/meal-service/` - meal plans
- `services/user-service/` - user profiles, trainer-client relationships
- `services/chatbot-service/` - chatbot
- `frontend/` - React frontend
- `database/` - migrations and schema

## Running the Project
- Start everything: `npm run dev` (from the root folder)
- Start one service: `npm run dev` (inside that service folder)
- Run migrations: `node migrate.js` (inside `database/`)
- Run tests: `npm test` (inside auth-service or food-service)

## Rules
- Explain what you're doing before making edits
- Ask before making architectural changes
- Do NOT refactor code I didn't ask you to touch
- Functional React components with hooks only
- Never hardcode secrets or add fallback values for environment variables
- Always use parameterised queries
- Check ownership on every read, update and delete
- Every database change goes through a new migration
- Run `npm test` before committing