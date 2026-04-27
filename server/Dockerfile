# =========================================================================
# ImmoPromDZ Backend API - Single Stage
# Node.js 20 + Express + TypeScript + Prisma
# =========================================================================

FROM node:20-alpine

LABEL maintainer="ImmoPromDZ Team"
LABEL description="Production runtime - Express API with Prisma ORM"
LABEL version="1.0"

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

RUN apk add --no-cache curl openssl

COPY package.json package-lock.json ./

RUN npm ci --only=production

COPY tsconfig.json ./
COPY src ./src
COPY prisma ./prisma

RUN npx prisma generate

RUN npx tsc

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

RUN mkdir -p /app/uploads && chown -R nodejs:nodejs /app/uploads

USER nodejs

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

EXPOSE 3001

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
