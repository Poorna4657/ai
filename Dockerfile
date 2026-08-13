# Dockerfile for MediSetu AI Full Stack Application
FROM node:20-alpine AS base
WORKDIR /app

# Step 1: Install dependencies & build backend
FROM base AS server-build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install
COPY server/ ./
RUN npx prisma generate
RUN npm run build

# Step 2: Install dependencies & build frontend
FROM base AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Final Production Image
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY --from=server-build /app/server/dist ./server/dist
COPY --from=server-build /app/server/node_modules ./server/node_modules
COPY --from=server-build /app/server/prisma ./server/prisma
COPY --from=server-build /app/server/package.json ./server/package.json

COPY --from=client-build /app/client/dist ./client/dist

EXPOSE 5000

CMD ["node", "server/dist/server.js"]
