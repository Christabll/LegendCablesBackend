#!/bin/bash
# Docker startup script for Legend Cables Backend

set -e  # Exit on error

echo "🐳 Starting Legend Cables Backend with Docker..."
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found!"
    if [ -f .env.example ]; then
        echo "📋 Copying .env.example to .env..."
        cp .env.example .env
        echo "✅ Created .env file"
        echo ""
        echo "⚠️  IMPORTANT: Please edit .env and set required values:"
        echo "   1. JWT_SECRET - Generate with: openssl rand -base64 32"
        echo ""
        echo "Press Enter after editing .env to continue, or Ctrl+C to exit..."
        read
    else
        echo "❌ Error: .env.example not found!"
        exit 1
    fi
fi

# Load environment variables
set -a
source .env 2>/dev/null || true
set +a

# Validate required environment variables
echo "🔍 Validating environment variables..."
echo ""

MISSING=0

if [ -z "$JWT_SECRET" ] || [ "$JWT_SECRET" = "your_jwt_secret_key_here_change_this_in_production" ]; then
    echo "❌ Error: JWT_SECRET is not set in .env file"
    echo "   Generate one with: openssl rand -base64 32"
    MISSING=1
else
    echo "✅ JWT_SECRET is set"
fi

# Note: DB_PASSWORD is not needed for SQLite
echo "✅ Database: SQLite (no password required)"

if [ $MISSING -eq 1 ]; then
    echo ""
    echo "❌ Missing required environment variables!"
    echo "   Please edit .env file and set the required values"
    exit 1
fi

echo ""
echo "✅ Environment variables validated"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running"
    echo "   Please start Docker and try again"
    exit 1
fi

# Detect docker-compose command (try docker compose first, then docker-compose)
if docker compose version > /dev/null 2>&1; then
    DOCKER_COMPOSE="docker compose"
elif docker-compose version > /dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
else
    echo "❌ Error: docker-compose not found"
    echo "   Please install docker-compose or use Docker Desktop"
    exit 1
fi

# Start Docker Compose
echo "🚀 Building and starting services..."
$DOCKER_COMPOSE up --build -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
$DOCKER_COMPOSE ps

echo ""
echo "✅ Services started!"
echo ""
echo "📍 API available at: http://localhost:${PORT:-5000}${API_PREFIX:-/api/v1}"
echo "🏥 Health check: http://localhost:${PORT:-5000}/health"
echo ""
echo "📋 Useful commands:"
echo "   View logs:       $DOCKER_COMPOSE logs -f api"
echo "   View all logs:   $DOCKER_COMPOSE logs -f"
echo "   Stop:            $DOCKER_COMPOSE down"
echo "   Restart:         $DOCKER_COMPOSE restart"
echo "   Status:          $DOCKER_COMPOSE ps"
echo ""
echo "📖 For more information, see SETUP.md"
