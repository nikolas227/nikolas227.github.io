# Civic Dashboard API

This adds a small Express API that fetches 311 records from NYC Open Data, computes the average response time (closed_date - created_date in hours), and exposes it at `/api/avg-response`.

Install and run:

```bash
npm install
npm start
```

Open http://localhost:3000 to load the dashboard (the server also serves static files in the project root).
