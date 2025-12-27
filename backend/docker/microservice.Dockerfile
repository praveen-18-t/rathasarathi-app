# Base Microservice Dockerfile
# This is a template - replace SERVICE_NAME with actual service name

ARG SERVICE_NAME=auth-service

FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./
COPY apps/${SERVICE_NAME}/package.json ./apps/${SERVICE_NAME}/
COPY libs/shared/package.json ./libs/shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build shared library
RUN pnpm --filter @ratha-sarathi/shared build

# Build service
RUN pnpm --filter ${SERVICE_NAME} build

# Production stage
FROM node:20-alpine AS production

ARG SERVICE_NAME=auth-service
ARG SERVICE_PORT=3001

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy built files and dependencies
COPY --from=base /app/package.json ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/apps/${SERVICE_NAME}/dist ./apps/${SERVICE_NAME}/dist
COPY --from=base /app/apps/${SERVICE_NAME}/package.json ./apps/${SERVICE_NAME}/
COPY --from=base /app/apps/${SERVICE_NAME}/node_modules ./apps/${SERVICE_NAME}/node_modules
COPY --from=base /app/libs/shared/dist ./libs/shared/dist
COPY --from=base /app/libs/shared/package.json ./libs/shared/

# Expose port
EXPOSE ${SERVICE_PORT}

# Start the application
CMD ["node", "apps/${SERVICE_NAME}/dist/main.js"]
