# ── ЭТАП 1: СБОРКА ──
FROM node:22-alpine AS builder

WORKDIR /app

# Копируем package.json и настройки npm (для сети)
COPY package*.json ./
COPY .npmrc* ./
COPY prisma ./prisma/

RUN npm ci

COPY . .
RUN npx prisma generate
RUN npm run build

# ── ЭТАП 2: ЗАПУСК ──
FROM node:22-alpine AS runner

WORKDIR /app

# Устанавливаем production-окружение
ENV NODE_ENV=production

# Копируем package.json и настройки npm
COPY package*.json ./
COPY .npmrc* ./

RUN npm ci --omit=dev

# Копируем собранный код и сгенерированный Prisma Client
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma

# Используем непривилегированного пользователя (безопасность)
USER node

EXPOSE 3000

CMD ["npm", "start"]