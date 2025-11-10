#!/bin/bash
# Docker stop script for Legend Cables Backend

echo "🛑 Stopping Legend Cables Backend services..."

# Detect docker-compose command (try docker compose first, then docker-compose)
if docker compose version > /dev/null 2>&1; then
    DOCKER_COMPOSE="docker compose"
elif docker-compose version > /dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
else
    echo "❌ Error: docker-compose not found"
    exit 1
fi

$DOCKER_COMPOSE down

echo "✅ Services stopped!"
