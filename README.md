# SupportDesk

> A full-stack AI-powered support ticket management system built with Django, React, and Docker.

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![Django](https://img.shields.io/badge/Django-REST_Framework-green?logo=django)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)

---

## What is SupportDesk?

SupportDesk is a clean, minimal support ticket system where users can submit issues and track their resolution. It uses **Google Gemini AI** to automatically suggest the category and priority of a ticket based on its content — saving time and reducing manual triage.

---

## Features

### Current
- **Submit tickets** with title, description, category, and priority
- **AI-powered classification** — Gemini auto-suggests category & priority from the ticket text
- **Ticket list** with composable filters: status, category, priority, and keyword search
- **Status management** — update ticket status (Open → In Progress → Resolved → Closed) directly from the card
- **Analytics dashboard** — total tickets, open count, tickets/day average, and breakdowns by category & priority
- **Fail-safe AI** — if the LLM fails or the key is missing, the form still works with manual input
- **DB-enforced constraints** — category, priority, and status values are validated at the database level
- **Dockerized setup** — one command gets the full stack running locally

### Ticket Fields
| Field | Values |
|---|---|
| Category | `billing`, `technical`, `account`, `general` |
| Priority | `low`, `medium`, `high`, `critical` |
| Status | `open`, `in_progress`, `resolved`, `closed` |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router v7, Lucide Icons |
| Backend | Django 4, Django REST Framework |
| Database | PostgreSQL 15 |
| AI / LLM | Google Gemini `gemini-2.5-flash` |
| Container | Docker, Docker Compose |

---

## Project Structure

```
support-ticket/
├── backend/
│   ├── core/               # Django settings, URLs, WSGI
│   ├── tickets/            # Models, serializers, views, LLM logic
│   ├── entrypoint.sh       # Runs migrations and starts Gunicorn
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Header, Footer, TicketCard, FilterBar, StatsCard, Toast
│   │   └── pages/          # HomePage, NewTicketPage, TicketsPage, DashboardPage
│   └── package.json
└── docker-compose.yml
```

---

## Getting Started

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) *(optional — AI suggestions only)*

### 1. Clone the repo

```bash
git clone https://github.com/your-username/support-ticket.git
cd support-ticket
```

### 2. Set up environment variables

```bash
# Windows CMD
copy .env.example .env

# PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Then open `.env` and fill in the values:

```dotenv
SECRET_KEY=your_long_random_secret_key
LLM_API_KEY=your_gemini_api_key      # leave empty to disable AI suggestions
```

### 3. Start the stack

```bash
docker compose up --build
```

### 4. Open in browser

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| API | http://localhost:8000/api/ |

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tickets/` | List all tickets (supports filters) |
| `POST` | `/api/tickets/` | Create a new ticket |
| `PATCH` | `/api/tickets/<id>/` | Update ticket (partial update) |
| `GET` | `/api/tickets/stats/` | Get dashboard stats |
| `POST` | `/api/tickets/classify/` | AI-suggest category & priority |

### Filter params for `GET /api/tickets/`
```
?category=billing
?priority=high
?status=open
?search=login+issue
```

---

## Design Decisions

- **Fail-safe AI classify endpoint** — returns `null` for suggestions on any LLM error; the form works regardless.
- **DB-level constraints** — `CheckConstraint` on category, priority, and status prevents invalid data even outside Django.
- **Aggregated stats** — the `/stats/` endpoint uses a single DB aggregate query instead of multiple round-trips.
- **Composable filters** — all filter params are optional and stack together cleanly.
- **Centralized startup** — `entrypoint.sh` handles migrations and server boot to keep `docker-compose.yml` clean.

---

## Troubleshooting

**`docker compose up --build` fails**
- Make sure Docker Desktop is running.
- Make sure ports `3000` and `8000` are not in use by another process.

**Frontend loads but API calls fail**
```bash
docker compose ps
docker compose logs backend --tail 100
docker compose logs db --tail 100
```

**AI suggestions not showing**
- Make sure `LLM_API_KEY` is set in `.env`.
- Restart after editing `.env`:
```bash
docker compose down
docker compose up --build
```

**Full clean reset** *(wipes DB data)*
```bash
docker compose down -v
docker compose up --build
```

---

## Roadmap

Features planned for future versions:

- [ ] **User authentication** — sign up, login, JWT-based sessions, role-based access (admin / agent / user)
- [ ] **Ticket assignment** — assign tickets to support agents with workload view
- [ ] **Email notifications** — notify users and agents on status changes
- [ ] **File attachments** — attach screenshots or logs to a ticket
- [ ] **Comment threads** — internal agent notes and public replies per ticket
- [ ] **SLA tracking** — response time targets and breach alerts per priority level
- [ ] **Advanced analytics** — resolution time trends, agent performance metrics, chart visualisations
- [ ] **Dark mode** — system-aware theme toggle
- [ ] **API rate limiting** — throttle endpoints to prevent abuse
- [ ] **Test suite & CI** — pytest for backend, Vitest for frontend, automated GitHub Actions pipeline
- [ ] **Production config** — `DEBUG=False`, strict CORS / `ALLOWED_HOSTS`, HTTPS support, secret management

---

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push and open a PR

---

## License

[MIT](LICENSE)

