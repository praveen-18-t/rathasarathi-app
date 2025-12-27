# API Gateway Dockerfile
FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./
COPY apps/api-gateway/package.json ./apps/api-gateway/
COPY libs/shared/package.json ./libs/shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build shared library
RUN pnpm --filter @ratha-sarathi/shared build

# Build api-gateway
RUN pnpm --filter api-gateway build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy built files and dependencies
COPY --from=base /app/package.json ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/apps/api-gateway/dist ./apps/api-gateway/dist
COPY --from=base /app/apps/api-gateway/package.json ./apps/api-gateway/
COPY --from=base /app/apps/api-gateway/node_modules ./apps/api-gateway/node_modules
COPY --from=base /app/libs/shared/dist ./libs/shared/dist
COPY --from=base /app/libs/shared/package.json ./libs/shared/

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "apps/api-gateway/dist/main.js"]
