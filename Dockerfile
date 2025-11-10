# Use Node.js LTS version
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dumb-init for proper signal handling, curl for healthcheck, and python3/build tools for better-sqlite3
RUN apk add --no-cache dumb-init curl python3 make g++

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for TypeScript build)
RUN npm ci

# Copy source code and config files
COPY tsconfig.json ./
COPY src ./src

# Build TypeScript
RUN npm run build

# Remove devDependencies to reduce image size
RUN npm prune --production

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 5000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["npm", "start"]

