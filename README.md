# Receipt Scanner — Admin portal

Web dashboard for the same Python API used by the Flutter app. After login, you get a **sidebar layout** with:

- **Home** — KPI cards and **charts** (expenses by month, income mix pie).
- **Income** — searchable table + recurrence filter (uses `GET /incomes`).
- **Expenses** — searchable table + mart filter (uses `GET /expenses`).

The dashboard shell **only appears when a session exists** (JWT from `POST /auth/login`). Visiting `/login` while already signed in redirects to the dashboard.

## Setup

```bash
cd receipt-scanner-admin
npm install
cp .env.example .env   # optional: set VITE_API_BASE_URL
npm run dev
```

Default API URL is `http://127.0.0.1:8000`. Ensure the FastAPI server has CORS enabled (the project already allows `*`).

## Production build

```bash
npm run build
npm run preview   # serves ./dist
```

Serve `dist/` behind HTTPS in production and point `VITE_API_BASE_URL` at your API host.
