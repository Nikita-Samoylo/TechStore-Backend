# ── ЭТАП 1: СБОРКА ──
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY .npmrc* ./
COPY prisma ./prisma/

RUN npm ci

COPY . .
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" npx prisma generate
RUN npm run build

# ── ЭТАП 2: ЗАПУСК ──
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache memcached

COPY package*.json ./
COPY .npmrc* ./

RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma

USER node

EXPOSE 3000

CMD ["sh", "-c", "memcached -m 64 -p 11211 -l 127.0.0.1 -u node & sleep 1 && npm start"]