# 🚀 Complete Setup Guide - Legend Cables Backend

This guide will help you set up and run the Legend Cables Backend API using Docker with SQLite database.

## Prerequisites

- Docker and Docker Compose installed
- Git (to clone the repository)

## Quick Start

### 1. Clone and Navigate to Project

```bash
cd legend-cables-backend
```

### 2. Set Up Environment Variables

```bash
# Copy the example environment file (if it exists)
cp .env.example .env

# Or create .env file manually
touch .env
```

### 3. Required Environment Variables

**MUST SET THIS VALUE:**

1. **JWT_SECRET** - Generate a secure secret:
   ```bash
   openssl rand -base64 32
   ```
   Copy the output and paste it as `JWT_SECRET` in your `.env` file.

**Note:** SQLite database requires no password or additional configuration. The database file will be created automatically in the `data/` directory.

### 4. Start the Application

```bash
# Option 1: Use the helper script (recommended)
./docker-start.sh

# Option 2: Manual start
docker compose up --build -d
# OR (if using Docker Compose V1)
docker-compose up --build -d
```

### 5. Verify Services Are Running

```bash
# Check container status
docker compose ps
# OR
docker-compose ps

# View API logs
docker compose logs -f api
# OR
docker-compose logs -f api

# Test health endpoint
curl http://localhost:5000/health
```

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT token signing | Generate with `openssl rand -base64 32` |

### Server Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Port the API server listens on |
| `NODE_ENV` | `development` | Environment mode (development/production) |
| `API_PREFIX` | `/api/v1` | API route prefix |
| `BASE_URL` | `http://localhost:5000` | Base URL for the API |

### Database Configuration (SQLite)

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_PATH` | `data` | Directory where SQLite database file is stored (creates `data/legend_cables.db`) |

### JWT Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `JWT_SECRET` | - | **REQUIRED** - Secret for access tokens |
| `JWT_REFRESH_SECRET` | (uses JWT_SECRET) | Secret for refresh tokens |
| `JWT_EXPIRES_IN` | `7d` | Access token expiration |
| `JWT_REFRESH_EXPIRES_IN` | `30d` | Refresh token expiration |

### CORS Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed frontend origin |

### Rate Limiting

| Variable | Default | Description |
|----------|---------|-------------|
| `RATE_LIMIT_API_WINDOW_MS` | `900000` | API rate limit window (15 min) |
| `RATE_LIMIT_API_MAX` | `100` | Max API requests per window |
| `RATE_LIMIT_AUTH_WINDOW_MS` | `900000` | Auth rate limit window (15 min) |
| `RATE_LIMIT_AUTH_MAX` | `5` | Max auth requests per window |

### Pagination

| Variable | Default | Description |
|----------|---------|-------------|
| `PAGINATION_DEFAULT_LIMIT` | `50` | Default items per page |
| `PAGINATION_MAX_LIMIT` | `1000` | Maximum items per page |
| `PAGINATION_DEFAULT_OFFSET` | `0` | Default pagination offset |

### Reports

| Variable | Default | Description |
|----------|---------|-------------|
| `REPORTS_TOP_ITEMS_LIMIT` | `10` | Top N items in reports |
| `REPORTS_DEFAULT_RECENT_SCANS` | `10` | Recent scans in user reports |
| `REPORTS_DEFAULT_USER_SCANS` | `100` | Default scans for user reports |

### Logging

| Variable | Default | Description |
|----------|---------|-------------|
| `LOG_LEVEL` | `info` | Logging level (error/warn/info/debug) |
| `LOG_SERVICE_NAME` | `api` | Service name in logs |

## Docker Services

The application runs two Docker services:

1. **Redis** - Cache server (port 6379) - Currently optional
2. **API** - Backend API server (port 5000)

**Note:** SQLite database file is stored in `./data/legend_cables.db` and is persisted via Docker volume mount.

## Database Migrations

Database migrations run automatically when the API container starts for the first time. Migrations are located in `src/database/migrations/` and are executed in alphabetical order. The SQLite database file is created automatically in the `data/` directory.

## Common Commands

### Start Services
```bash
docker compose up -d
# OR
docker-compose up -d
```

### Stop Services
```bash
docker compose down
# OR
docker-compose down
```

### View Logs
```bash
# All services
docker compose logs -f
# OR
docker-compose logs -f

# API only
docker compose logs -f api
# OR
docker-compose logs -f api
```

### Restart Services
```bash
docker compose restart
# OR
docker-compose restart
```

### Rebuild After Code Changes
```bash
docker compose up --build -d
# OR
docker-compose up --build -d
```

### Access SQLite Database (from host)
```bash
# Install sqlite3 if needed
sudo apt-get install sqlite3  # Ubuntu/Debian
brew install sqlite3          # macOS

# Access database
sqlite3 data/legend_cables.db
```

### Reset Database (WARNING: Deletes all data)
```bash
# Stop containers
docker compose down
# OR
docker-compose down

# Remove database file
rm -rf data/legend_cables.db

# Start containers (database will be recreated)
docker compose up -d
# OR
docker-compose up -d
```

## Testing the API

### Health Check
```bash
curl http://localhost:5000/health
```

### Login (Create User)
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

### Get QR Code
```bash
curl -X GET http://localhost:5000/api/v1/scans/qr-code \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Record a Scan
```bash
curl -X POST http://localhost:5000/api/v1/scans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"scannedPhone": "+0987654321"}'
```

## Troubleshooting

### Services Won't Start

1. **Check if ports are already in use:**
   ```bash
   # Check port 5000
   lsof -i :5000
   
   # Check port 6379 (Redis)
   lsof -i :6379
   ```

2. **Check Docker logs:**
   ```bash
   docker compose logs
   # OR
   docker-compose logs
   ```

3. **Verify .env file exists and has required values:**
   ```bash
   cat .env | grep JWT_SECRET
   ```

### Database Connection Issues

1. **Check if data directory exists:**
   ```bash
   ls -la data/
   ```

2. **Check database file:**
   ```bash
   ls -lh data/legend_cables.db
   ```

3. **Check API logs for database errors:**
   ```bash
   docker compose logs api
   # OR
   docker-compose logs api
   ```

### API Not Responding

1. **Check API logs:**
   ```bash
   docker compose logs api
   # OR
   docker-compose logs api
   ```

2. **Verify API container is running:**
   ```bash
   docker compose ps api
   # OR
   docker-compose ps api
   ```

3. **Check health endpoint:**
   ```bash
   curl http://localhost:5000/health
   ```

### Docker Compose Command Not Found

If you see `docker-compose: command not found`, try:
- Docker Compose V2: `docker compose` (with space)
- Docker Compose V1: `docker-compose` (with hyphen)

The `docker-start.sh` script automatically detects the correct command.

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in `.env`
2. Use strong, unique value for `JWT_SECRET`
3. Set `CORS_ORIGIN` to your actual frontend domain
4. Consider using Docker secrets for sensitive values
5. Set up proper backup strategy for SQLite database file (`data/legend_cables.db`)
6. Configure reverse proxy (nginx) for SSL/TLS
7. Set up monitoring and logging
8. Regularly backup the `data/` directory

## Support

For issues or questions, check:
- API documentation in README.md
- Docker logs: `docker compose logs` or `docker-compose logs`
- Health endpoint: `http://localhost:5000/health`
