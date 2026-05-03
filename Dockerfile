# ----- STAGE 1: DEPENDÊNCIAS -----
FROM oven/bun:1 AS deps

WORKDIR /app
COPY package.json bun.lockb* ./
RUN bun install

# ----- STAGE 2: BUILD -----
FROM oven/bun:1 AS builder

WORKDIR /app

# Definir ARGs para receber do docker-compose
ARG BETTER_AUTH_SECRET
ARG DATABASE_URL

# Copiar node_modules da etapa anterior
COPY --from=deps /app/node_modules ./node_modules

# Copiar código fonte
COPY . .

# Carregar variáveis de ambiente no momento do build
ENV BETTER_AUTH_SECRET=${BETTER_AUTH_SECRET}
ENV DATABASE_URL=${DATABASE_URL}

# Build do Next.js
RUN bun run build

# ----- STAGE 3: PRODUÇÃO -----
FROM oven/bun:1-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV BETTER_AUTH_SECRET=${BETTER_AUTH_SECRET}
ENV DATABASE_URL=${DATABASE_URL}

# Copiar apenas o necessário (otimização)
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
# copiar configs do drizzle
# ✅ DRIZZLE (CORRETO PARA TI)
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder /app/db ./db

EXPOSE 3000

# Start do Next.js
CMD ["bun", "run", "start"]
