# biashara-books

## Deploy (Docker)

Runs Postgres, the Spring Boot API (port 8080) and the web dashboard (port 3000) on one host.

```bash
cp .env.example .env        # fill in passwords, JWT_SECRET and PUBLIC_API_HOST
docker compose up -d --build
docker compose logs -f backend
```

- API: `http://<host>:8080/api`
- Dashboard: `http://<host>:3000`
- Mobile app: set `EXPO_PUBLIC_API_URL=http://<host>:8080/` in `biashara-books-app/.env`

Database data and uploaded photos live in the `pgdata` and `uploads` Docker volumes and survive redeploys.
Changing `PUBLIC_API_HOST` requires rebuilding the dashboard: `docker compose up -d --build dashboard`.
