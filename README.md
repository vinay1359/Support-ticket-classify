# SupportDesk

SupportDesk is a support ticket system built with:
- Backend: Django + DRF + PostgreSQL
- Frontend: React + Vite
- Runtime: Docker Compose

## Run from ZIP folder

1. Extract the ZIP.
2. Open terminal in project root (where `docker-compose.yml` exists).
3. Create `.env`:
   - Windows CMD: `copy .env.example .env`
   - PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
4. Update `.env` (minimum):
   ```dotenv
   SECRET_KEY=your_long_random_secret
   LLM_API_KEY=your_gemini_api_key
   ```
   If AI is not needed, keep `LLM_API_KEY` empty.
5. Start project:
   ```bash
   docker compose up --build
   ```
6. Open:
   - Frontend: http://localhost:3000
   - API: http://localhost:8000/api/

## Features

- Create ticket with title, description, category, priority
- AI suggestion for category and priority
- List tickets with filters (status, category, priority, search)
- Update ticket status from ticket card
- Dashboard for total/open/average/day and category/priority breakdown

## LLM used and why

- LLM: Google Gemini `gemini-2.5-flash`
- Reason:
  - Fast response for short classification task
  - Good structured JSON output
  - Cost-effective for this use case

## Key design decisions

- Classify endpoint is fail-safe: if LLM fails, it returns null suggestions and form still works.
- Stats endpoint uses DB aggregation for better performance.
- Filters are composable (`category`, `priority`, `status`, `search`).
- Ticket values are enforced with DB constraints for data consistency.
- Backend startup is centralized in `backend/entrypoint.sh` to avoid duplicate compose logic.

## Common issues and solutions

1. `docker compose up --build` fails
   - Check Docker Desktop is running.
   - Check ports `3000` and `8000` are free.

2. Frontend loads but API fails
   - Run:
     ```bash
     docker compose ps
     docker compose logs backend --tail 100
     docker compose logs db --tail 100
     ```

3. AI suggestion returns empty
   - Set valid `LLM_API_KEY` in `.env`.
   - Restart:
     ```bash
     docker compose down
     docker compose up --build
     ```

4. Need clean reset
   ```bash
   docker compose down -v
   docker compose up --build
   ```

## Future improvements

- Add authentication and user roles
- Add API rate limiting
- Add assignment workflow and notifications
- Add attachment upload support
- Add test suite and CI pipeline
- Add production profile (`DEBUG=False`, strict CORS/hosts)
