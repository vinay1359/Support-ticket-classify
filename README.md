# SupportDesk

SupportDesk is a full-stack support ticket system built as a monorepo:
- Backend: Django + Django REST Framework + PostgreSQL
- Frontend: React + Vite
- Runtime: Docker Compose

## Prerequisites

- Docker
- Docker Compose (v2+)

## Quick Start

1. Clone and enter the repo:
   ```bash
   git clone <your-repo-url>
   cd support-ticket
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```
   If `cp` is unavailable on Windows CMD, use:
   ```bat
   copy .env.example .env
   ```

3. Update `.env` (minimum required):
   ```dotenv
   LLM_API_KEY=your_gemini_api_key_here
   SECRET_KEY=your_long_random_django_secret
   ```

4. Start everything:
   ```bash
   docker compose up --build
   ```

5. Open app:
   - Frontend: http://localhost:3000
   - Backend API base: http://localhost:8000/api/

## Environment Variables

Defined in `.env.example`:

```dotenv
LLM_API_KEY=your_gemini_api_key_here
LLM_PROVIDER=gemini
POSTGRES_DB=ticketsdb
POSTGRES_USER=ticketsuser
POSTGRES_PASSWORD=ticketspassword
SECRET_KEY=your_django_secret_key_here_use_a_long_random_string
DEBUG=True
```

## LLM Choice

The classify endpoint uses **Google Gemini** (`gemini-2.5-flash`) for automatic category and priority suggestions.

Why this model:
- Fast response time for `onBlur` UX
- Cost-effective for short classification prompts
- Good structured JSON compliance when prompted with strict output format

## Backend Design Decisions

### 1) Classify endpoint is fail-safe
`POST /api/tickets/classify/` always returns HTTP 200.
If Gemini fails (timeout, API error, invalid JSON, malformed content), response is:

```json
{ "suggested_category": null, "suggested_priority": null }
```

This ensures ticket creation flow never breaks due to LLM instability.

### 2) Stats endpoint uses ORM aggregation
`GET /api/tickets/stats/` uses ORM-level `aggregate()` with filtered `Count()` expressions.
No Python-side counting loops are used for breakdown totals.

### 3) Filters are composable
`GET /api/tickets/` supports combined filters with query params:
- `category`
- `priority`
- `status`
- `search` (matches both title and description)

### 4) Database-level constraints
`Ticket` includes DB-level constraints for allowed values:
- category: `billing | technical | account | general`
- priority: `low | medium | high | critical`
- status: `open | in_progress | resolved | closed`

## Frontend Behavior

### Ticket form
- Required title (max 200) with live character count
- Required description
- Category/priority suggested by LLM when user clicks **Get AI Suggestion**
- Manual category/priority selection is always available
- Graceful fallback message when auto-suggest unavailable
- Success navigates to tickets list and refreshes list/stats

### Ticket list
- Newest first
- Combined filtering (category, priority, status, search)
- Description truncation on card
- Inline status updates via PATCH
- Color-coded badges for category/priority/status

### Stats dashboard
- Total tickets
- Open tickets
- Average tickets/day (1 decimal)
- Priority breakdown
- Category breakdown

## API Reference

### `POST /api/tickets/`
Create a ticket.

Required fields:
- `title`
- `description`
- `category`
- `priority`

### `GET /api/tickets/`
List tickets (newest first).

Optional query params:
- `?category=`
- `?priority=`
- `?status=`
- `?search=`

### `PATCH /api/tickets/<id>/`
Partial update (typically status, category, priority).

### `GET /api/tickets/stats/`
Returns:

```json
{
  "total_tickets": 0,
  "open_tickets": 0,
  "avg_tickets_per_day": 0.0,
  "priority_breakdown": {
    "low": 0,
    "medium": 0,
    "high": 0,
    "critical": 0
  },
  "category_breakdown": {
    "billing": 0,
    "technical": 0,
    "account": 0,
    "general": 0
  }
}
```

### `POST /api/tickets/classify/`
Request:

```json
{ "description": "User-facing ticket text" }
```

Response:

```json
{ "suggested_category": "technical", "suggested_priority": "high" }
```

or fallback:

```json
{ "suggested_category": null, "suggested_priority": null }
```

## Project Structure

```text
support-ticket/
├─ backend/
│  ├─ core/
│  ├─ tickets/
│  ├─ requirements.txt
│  └─ Dockerfile
├─ frontend/
│  ├─ src/
│  │  ├─ api.js
│  │  ├─ App.jsx
│  │  ├─ components/
│  │  │  ├─ FilterBar.jsx
│  │  │  ├─ Footer.jsx
│  │  │  ├─ Header.jsx
│  │  │  ├─ StatsCard.jsx
│  │  │  ├─ TicketCard.jsx
│  │  │  └─ Toast.jsx
│  │  ├─ pages/
│  │  │  ├─ DashboardPage.jsx
│  │  │  ├─ HomePage.jsx
│  │  │  ├─ NewTicketPage.jsx
│  │  │  └─ TicketsPage.jsx
│  │  └─ index.jsx
│  ├─ index.html
│  ├─ vite.config.js
│  └─ Dockerfile
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

## Troubleshooting

- If containers build but use stale code:
  ```bash
  docker compose up --build
  ```

- If DB credentials changed after first run and DB behaves inconsistently:
  ```bash
  docker compose down -v
  docker compose up --build
  ```

- Check logs:
  ```bash
  docker compose logs backend --tail 100
  docker compose logs frontend --tail 100
  ```
