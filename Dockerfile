# Build frontend
FROM node:24-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# Runtime: one Node process serves API, Socket.IO, and the built frontend
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY backend/package*.json backend/
RUN npm --prefix backend ci --omit=dev --no-audit --no-fund
COPY backend/ backend/
COPY --from=frontend-build /app/frontend/dist frontend/dist
EXPOSE 3000
CMD ["node", "backend/src/index.js"]
