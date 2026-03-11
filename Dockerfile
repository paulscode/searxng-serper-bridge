# SearXNG-Serper Bridge
# A Serper-compatible API that proxies requests to SearXNG

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev for build)
RUN npm ci

# Copy source code
COPY tsconfig.json ./
COPY src/ ./src/

# Build TypeScript
RUN npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S bridge -u 1001

# Copy package files and install production dependencies only
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force && \
    rm -rf node_modules/onnxruntime-node && \
    mkdir -p node_modules/onnxruntime-node && \
    echo '{"name":"onnxruntime-node","main":"index.js"}' > node_modules/onnxruntime-node/package.json && \
    echo 'module.exports = require("onnxruntime-web");' > node_modules/onnxruntime-node/index.js

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Set ownership
RUN chown -R bridge:nodejs /app

# Switch to non-root user
USER bridge

# Environment variables with defaults
ENV NODE_ENV=production \
    PORT=3000 \
    SEARXNG_BASE_URL=http://searxng:8080 \
    DEFAULT_NUM_RESULTS=10 \
    DEFAULT_COUNTRY=us \
    DEFAULT_LANGUAGE=en \
    REQUEST_TIMEOUT=30000 \
    LOG_LEVEL=info \
    VERIFY_SSL=true

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start the application
CMD ["node", "dist/index.js"]
